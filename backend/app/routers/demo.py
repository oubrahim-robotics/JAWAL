import json

from fastapi import APIRouter, HTTPException

from app.config import DATA_DIR
from app.models.schemas import DemoLandmarkOption, LanguageCode, ScanResult
from app.services.database import get_landmark_by_id, get_landmarks

router = APIRouter(prefix="/api/demo", tags=["demo"])

DEMO_SCANS_FILE = DATA_DIR / "demo" / "scans.json"


def _load_demo_scans() -> list[dict]:
    with open(DEMO_SCANS_FILE, encoding="utf-8") as f:
        return json.load(f)["scans"]


@router.get("/landmarks", response_model=list[DemoLandmarkOption])
def list_demo_landmarks():
    """Landmarks the presenter can pick from in Demo Mode (no network calls)."""
    return [
        DemoLandmarkOption(id=lm["id"], landmark_name=lm["landmark_name"], scan_type=lm["scan_type"])
        for lm in get_landmarks()
    ]


@router.get("/scan", response_model=ScanResult)
def demo_scan(landmark_id: str, language: LanguageCode):
    """Failsafe path: returns pre-cached JSON + points at a pre-generated static MP3.
    Zero live network calls, so the pitch can't fail on venue Wi-Fi."""
    scans = _load_demo_scans()

    match = next((s for s in scans if s["landmark_id"] == landmark_id and s["language"] == language), None)
    fallback_used = False
    if match is None:
        match = next((s for s in scans if s["landmark_id"] == landmark_id and s["language"] == "en"), None)
        fallback_used = True

    if match is None:
        raise HTTPException(status_code=404, detail="No demo data cached for this landmark.")

    result = dict(match["result"])
    audio_language = "en" if fallback_used else language
    audio_filename = f"{landmark_id}_{audio_language}.mp3"
    landmark = get_landmark_by_id(landmark_id)

    return ScanResult(
        **result,
        language=language,
        audio_url=f"/demo-audio/{audio_filename}",
        matched_landmark_id=landmark_id,
        source="demo",
        gallery=landmark.get("gallery", []) if landmark else [],
    )
