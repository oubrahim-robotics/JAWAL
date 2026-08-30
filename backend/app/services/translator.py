import io

from openai import AsyncOpenAI

from app.config import LANGUAGE_LABELS, get_settings


async def transcribe(audio_bytes: bytes, filename: str) -> str:
    """Speech-to-text via Whisper. Auto-detects the spoken language."""
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    file_obj = io.BytesIO(audio_bytes)
    file_obj.name = filename

    transcription = await client.audio.transcriptions.create(
        model="whisper-1",
        file=file_obj,
    )
    return transcription.text.strip()


async def translate_text(text: str, to_language_code: str) -> str:
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    label = LANGUAGE_LABELS[to_language_code]

    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {
                "role": "system",
                "content": (
                    f"You are a professional live interpreter for a face-to-face conversation. "
                    f"Translate the user's message into natural, spoken {label}. "
                    "Respond with ONLY the translation — no quotes, no notes, no original text."
                ),
            },
            {"role": "user", "content": text},
        ],
        max_tokens=300,
    )
    return (response.choices[0].message.content or "").strip()
