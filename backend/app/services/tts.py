import hashlib

import edge_tts

from app.config import AUDIO_CACHE_DIR, LANGUAGE_VOICE_MAP


def _cache_key(text: str, language_code: str) -> str:
    digest = hashlib.sha256(f"{language_code}:{text}".encode("utf-8")).hexdigest()[:24]
    return f"{digest}.mp3"


async def synthesize(text: str, language_code: str) -> str:
    """Generate (or reuse cached) narration audio. Returns the filename inside AUDIO_CACHE_DIR."""
    voice = LANGUAGE_VOICE_MAP[language_code]
    filename = _cache_key(text, language_code)
    filepath = AUDIO_CACHE_DIR / filename

    if not filepath.exists():
        AUDIO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(str(filepath))

    return filename
