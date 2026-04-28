from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.gemini_service import analyze_debate
from services.bigquery_service import insert_debate_session

router = APIRouter()


class DebateRequest(BaseModel):
    position_a: str
    position_b: str


@router.post("/analyze")
async def analyze(req: DebateRequest):
    if not req.position_a.strip() or not req.position_b.strip():
        raise HTTPException(status_code=400, detail="Both positions must be provided.")
    try:
        result = await analyze_debate(req.position_a, req.position_b)
        try:
            insert_debate_session({
                "position_a": req.position_a[:300],
                "position_b": req.position_b[:300],
                **result,
            })
        except Exception:
            pass
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
