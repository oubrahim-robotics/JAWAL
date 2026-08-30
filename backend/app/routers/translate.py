from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import LanguageCode, TranslateResult
from app.services import translator, tts

router = APIRouter(prefix="/api/translate", tags=["translate"])

MAX_AUDIO_BYTES = 10 * 1024 * 1024


@router.post("", response_model=TranslateResult)
async def translate_speech(
    audio: UploadFile = File(...),
    to_language: LanguageCode = Form(...),
):
    audio_bytes = await audio.read()
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=400, detail="Recording too long (max 10MB).")
    if len(audio_bytes) < 500:
        raise HTTPException(status_code=400, detail="Recording too short — hold the button and speak.")

    try:
        transcript = await translator.transcribe(audio_bytes, audio.filename or "speech.webm")
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Transcription failed: {exc}") from exc

    if not transcript:
        raise HTTPException(status_code=400, detail="Couldn't hear any speech — try again, a bit closer to the mic.")

    try:
        translated = await translator.translate_text(transcript, to_language)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Translation failed: {exc}") from exc

    try:
        audio_filename = await tts.synthesize(translated, to_language)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Speech synthesis failed: {exc}") from exc

    return TranslateResult(
        transcript=transcript,
        translated_text=translated,
        audio_url=f"/audio/{audio_filename}",
        to_language=to_language,
    )
