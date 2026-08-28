from fastapi import APIRouter, HTTPException

from app.config import LANGUAGE_LABELS
from app.models.schemas import TripPlanRequest, TripPlanResult
from app.services import planner

router = APIRouter(prefix="/api", tags=["plan"])


@router.post("/plan", response_model=TripPlanResult)
async def plan_trip(request: TripPlanRequest):
    try:
        result = await planner.generate_trip_plan(
            days=request.days,
            daily_budget=request.daily_budget,
            currency=request.currency,
            interests=request.interests,
            language_code=request.language,
            language_label=LANGUAGE_LABELS[request.language],
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Trip planner request failed: {exc}") from exc

    return TripPlanResult(**result)
