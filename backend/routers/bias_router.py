from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.gemini_service import analyze_bias
from services.bigquery_service import insert_bias_report, get_recent_bias_reports

router = APIRouter()


class BiasRequest(BaseModel):
    text: str


@router.post("/analyze")
async def analyze(req: BiasRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    try:
        result = await analyze_bias(req.text)
        try:
            insert_bias_report({"input_text": req.text[:500], **result})
        except Exception:
            pass  
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history")
def history(limit: int = 20):
    try:
        return get_recent_bias_reports(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
