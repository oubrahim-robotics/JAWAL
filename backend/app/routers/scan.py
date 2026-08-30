from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import LanguageCode, ScanResult
from app.services import tts, vision
from app.services.database import find_landmark_by_name

router = APIRouter(prefix="/api", tags=["scan"])

MAX_IMAGE_BYTES = 8 * 1024 * 1024


@router.post("/scan", response_model=ScanResult)
async def scan(
    image: UploadFile = File(...),
    language: LanguageCode = Form(...),
    hint_scan_type: str | None = Form(default=None),
):
    if image.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail="Image must be JPEG, PNG, or WEBP.")

    image_bytes = await image.read()
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image too large (max 8MB).")

    try:
        result = await vision.classify_scan(
            image_bytes=image_bytes,
            content_type=image.content_type,
            language_code=language,
            hint_scan_type=hint_scan_type,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Vision AI request failed: {exc}") from exc

    matched = find_landmark_by_name(result["landmark_name"])

    try:
        audio_filename = await tts.synthesize(result["narrative_script"], language)
        audio_url = f"/audio/{audio_filename}"
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Audio synthesis failed: {exc}") from exc

    return ScanResult(
        **result,
        language=language,
        audio_url=audio_url,
        matched_landmark_id=matched["id"] if matched else None,
        source="live",
        gallery=matched.get("gallery", []) if matched else [],
    )
