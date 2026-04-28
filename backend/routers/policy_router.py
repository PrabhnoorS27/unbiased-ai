from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.gemini_service import recommend_policy
from services.bigquery_service import insert_policy_decision

router = APIRouter()


class PolicyRequest(BaseModel):
    bias_summary: str
    bias_type: str


@router.post("/recommend")
async def recommend(req: PolicyRequest):
    if not req.bias_summary.strip():
        raise HTTPException(status_code=400, detail="bias_summary is required.")
    try:
        result = await recommend_policy(req.bias_summary, req.bias_type)
        try:
            insert_policy_decision({
                "bias_summary": req.bias_summary[:300],
                "bias_type": req.bias_type,
                **result,
            })
        except Exception:
            pass
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
