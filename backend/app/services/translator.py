import io

from openai import AsyncOpenAI

from app.config import LANGUAGE_LABELS, WHISPER_LANGUAGE_MAP, get_settings

# Domain vocabulary Whisper would otherwise mangle. Seeding the decoder with these
# terms markedly improves proper nouns on short, noisy phone recordings.
BASE_VOCAB = (
    "Casablanca, Morocco, Hassan II Mosque, Habous Quarter, Cinéma Rialto, "
    "Sacré-Coeur Cathedral, zellige, gebs, tadelakt, muqarnas, medina, riad, souk, "
    "Marrakech, Fez, Atlas Mountains, dirham, Darija."
)


async def transcribe(
    audio_bytes: bytes,
    filename: str,
    language_code: str | None = None,
    context: str | None = None,
) -> str:
    """Speech-to-text via Whisper.

    `language_code` is one of our app language codes; passing it stops Whisper from
    guessing the language on a short clip. `context` adds page-specific vocabulary
    (e.g. the landmark being discussed) to bias decoding toward the right words.
    """
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    file_obj = io.BytesIO(audio_bytes)
    file_obj.name = filename

    prompt = BASE_VOCAB if not context else f"{context} {BASE_VOCAB}"

    kwargs: dict = {
        "model": "whisper-1",
        "file": file_obj,
        "prompt": prompt,
        "temperature": 0,
    }
    whisper_language = WHISPER_LANGUAGE_MAP.get(language_code or "")
    if whisper_language:
        kwargs["language"] = whisper_language

    transcription = await client.audio.transcriptions.create(**kwargs)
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
