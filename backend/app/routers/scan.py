import json
import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import LanguageCode, ScanChatResult, ScanResult
from app.services import landmark_chat, translator, tts, vision
from app.services.database import find_landmark_by_name

router = APIRouter(prefix="/api", tags=["scan"])
logger = logging.getLogger(__name__)

MAX_IMAGE_BYTES = 8 * 1024 * 1024
MAX_AUDIO_BYTES = 10 * 1024 * 1024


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

    audio_url = None
    try:
        audio_filename = await tts.synthesize(result["narrative_script"], language)
        audio_url = f"/audio/{audio_filename}"
    except Exception as exc:
        logger.warning("Scan narration synthesis failed (%s)", type(exc).__name__)

    return ScanResult(
        **result,
        language=language,
        audio_url=audio_url,
        matched_landmark_id=matched["id"] if matched else None,
        source="live",
        gallery=matched.get("gallery", []) if matched else [],
    )


@router.post("/scan/chat", response_model=ScanChatResult)
async def scan_chat(
    audio: UploadFile = File(...),
    landmark_name: str = Form(...),
    persona: str = Form(...),
    era_or_style: str = Form(...),
    historical_context: str = Form(...),
    language: LanguageCode = Form(...),
    history: str = Form("[]"),
):
    """Continue the conversation with the scanned landmark's persona, by voice."""
    audio_bytes = await audio.read()
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=400, detail="Recording too long (max 10MB).")
    if len(audio_bytes) < 500:
        raise HTTPException(status_code=400, detail="Recording too short — hold the button and ask your question.")

    try:
        question = await translator.transcribe(
            audio_bytes,
            audio.filename or "question.webm",
            language_code=language,
            context=f"A visitor is asking about {landmark_name}, {era_or_style}.",
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Transcription failed: {exc}") from exc

    if not question:
        raise HTTPException(status_code=400, detail="Couldn't hear a question — try again, a bit closer to the mic.")

    try:
        history_list = json.loads(history)
        if not isinstance(history_list, list):
            history_list = []
    except (json.JSONDecodeError, TypeError):
        history_list = []

    try:
        answer = await landmark_chat.answer_question(
            landmark_name=landmark_name,
            persona=persona,
            era_or_style=era_or_style,
            historical_context=historical_context,
            language_code=language,
            question=question,
            history=history_list,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Couldn't reach {persona}: {exc}") from exc

    audio_url = None
    try:
        audio_filename = await tts.synthesize(answer, language)
        audio_url = f"/audio/{audio_filename}"
    except Exception as exc:
        logger.warning("Voice answer synthesis failed (%s)", type(exc).__name__)

    return ScanChatResult(question=question, answer=answer, audio_url=audio_url)
