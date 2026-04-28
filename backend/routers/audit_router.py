from fastapi import APIRouter, UploadFile, File, HTTPException
from services.gemini_service import analyze_audit_findings
from services.firebase_service import upload_audit_file
from services.bigquery_service import insert_audit_log
import pandas as pd
import io

router = APIRouter()


@router.post("/upload")
async def upload_audit_log(file: UploadFile = File(...)):
    allowed = {"text/csv", "application/json"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Only CSV or JSON files are accepted.")

    raw = await file.read()

   
    try:
        gcs_path = upload_audit_file(raw, file.filename, file.content_type)
    except Exception as e:
        gcs_path = f"storage_unavailable: {e}"

    
    try:
        if file.content_type == "text/csv":
            df = pd.read_csv(io.BytesIO(raw))
        else:
            df = pd.read_json(io.BytesIO(raw))

        summary = _disparate_impact_summary(df)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not parse file: {e}")

   
    try:
        ai_analysis = await analyze_audit_findings(summary)
    except Exception as e:
        ai_analysis = {"error": str(e)}

   
    try:
        insert_audit_log({"file": file.filename, "gcs_path": gcs_path, **ai_analysis})
    except Exception:
        pass

    return {"gcs_path": gcs_path, "statistical_summary": summary, "ai_analysis": ai_analysis}


def _disparate_impact_summary(df: pd.DataFrame) -> str:
    """Produce a plain-text summary of potential disparate impact."""
    lines = [f"Columns: {list(df.columns)}", f"Rows: {len(df)}"]

    for col in ["outcome", "decision", "approved", "result", "label"]:
        if col in df.columns:
            lines.append(f"Outcome distribution ({col}): {df[col].value_counts().to_dict()}")

    
    for col in ["gender", "race", "ethnicity", "age_group", "nationality"]:
        if col in df.columns:
            lines.append(f"Demographic distribution ({col}): {df[col].value_counts().to_dict()}")

    if len(lines) == 2:
        lines.append("No standard outcome or demographic columns detected. Manual inspection recommended.")

    return "\n".join(lines)
