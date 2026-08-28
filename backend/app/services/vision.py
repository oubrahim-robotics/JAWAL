import base64
import json

from openai import AsyncOpenAI

from app.config import LANGUAGE_LABELS, get_settings
from app.services.database import grounding_context

RESPONSE_SCHEMA = {
    "type": "json_schema",
    "json_schema": {
        "name": "jowal_scan_result",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "scan_type": {"type": "string", "enum": ["Macro", "Micro"]},
                "landmark_name": {"type": "string"},
                "confidence": {"type": "number"},
                "era_or_style": {"type": "string"},
                "materials_detected": {"type": "array", "items": {"type": "string"}},
                "historical_context": {"type": "string"},
                "persona": {"type": "string"},
                "narrative_script": {"type": "string"},
                "quest_unlock_id": {"type": "string"},
                "quest_prompt": {"type": "string"},
                "xp_awarded": {"type": "integer"},
                "badge_unlocked": {"type": ["string", "null"]},
            },
            "required": [
                "scan_type",
                "landmark_name",
                "confidence",
                "era_or_style",
                "materials_detected",
                "historical_context",
                "persona",
                "narrative_script",
                "quest_unlock_id",
                "quest_prompt",
                "xp_awarded",
                "badge_unlocked",
            ],
            "additionalProperties": False,
        },
    },
}

SYSTEM_PROMPT = """You are jowal (جوال), an AI cultural-heritage vision guide for Casablanca, Morocco.

You operate a dual-mode vision pipeline:
- Macro-Scan: full building facades (monuments) -> historical context, architectural style, era.
- Micro-Scan: close-up craftsmanship details (zellige, stucco/gebs, carved cedar wood, etc.) -> materials, \
artisanal technique, hidden cultural significance.

You MUST ground your answer in the following verified local database whenever the photo plausibly matches one \
of these entries. Prefer these verified facts over invented ones. If the photo doesn't match any entry, you may \
generate a reasonable, clearly-labeled best-effort answer for a generic Moroccan landmark or craft, but never \
invent specific dates/names as if verified when they are not.

VERIFIED DATABASE:
{grounding}

Respond ONLY with the structured JSON matching the schema. Field guidance:
- confidence: 0-1, how confident you are this matches a verified DB entry (use lower values like 0.3-0.5 if \
not a DB match).
- persona: pick "The Art Deco Historian" for Macro monument scans, or "The Traditional Artisan" for Micro \
craftsmanship scans (unless the DB entry specifies otherwise).
- narrative_script: a warm, engaging 3-5 sentence spoken-audio script in the persona's voice, written entirely \
in {language_label} ({language_code}). This is what will be read aloud via text-to-speech, so make it natural \
spoken language, not written prose. Do not include stage directions or the persona name itself in the script.
- historical_context, era_or_style, quest_prompt, landmark_name: also written in {language_label}.
- xp_awarded: 100 for Macro monument scans, 50 for Micro craftsmanship scans, unless the DB entry overrides this.
- quest_unlock_id: a short snake_case id.
- badge_unlocked: a short badge name in {language_label}, or null if none applies.
"""


def _encode_image(image_bytes: bytes, content_type: str) -> str:
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    return f"data:{content_type};base64,{b64}"


async def classify_scan(
    image_bytes: bytes,
    content_type: str,
    language_code: str,
    hint_scan_type: str | None = None,
) -> dict:
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    language_label = LANGUAGE_LABELS[language_code]
    system_prompt = SYSTEM_PROMPT.format(
        grounding=grounding_context(),
        language_label=language_label,
        language_code=language_code,
    )

    user_text = "Classify and narrate this scan."
    if hint_scan_type:
        user_text += f" The user indicates this is likely a {hint_scan_type}-Scan."

    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_text},
                    {"type": "image_url", "image_url": {"url": _encode_image(image_bytes, content_type)}},
                ],
            },
        ],
        response_format=RESPONSE_SCHEMA,
        max_tokens=800,
    )

    return json.loads(response.choices[0].message.content)
