import json
from functools import lru_cache

from app.config import LANDMARKS_FILE


@lru_cache
def get_landmarks() -> list[dict]:
    with open(LANDMARKS_FILE, encoding="utf-8") as f:
        return json.load(f)["landmarks"]


def get_landmark_by_id(landmark_id: str) -> dict | None:
    for lm in get_landmarks():
        if lm["id"] == landmark_id:
            return lm
    return None


def find_landmark_by_name(name: str) -> dict | None:
    """Best-effort fuzzy match of an LLM-returned landmark_name back to our grounding DB."""
    normalized = name.strip().lower()
    for lm in get_landmarks():
        if lm["landmark_name"].strip().lower() == normalized:
            return lm
    for lm in get_landmarks():
        db_name = lm["landmark_name"].strip().lower()
        if db_name in normalized or normalized in db_name:
            return lm
    return None


def grounding_context() -> str:
    """Serialize the known-landmarks DB into a compact block for the LLM system prompt,
    so it prefers verified facts over hallucinating new ones."""
    lines = []
    for lm in get_landmarks():
        lines.append(
            f"- id={lm['id']} | name={lm['landmark_name']} | scan_type={lm['scan_type']} | "
            f"lat={lm.get('lat')} | lng={lm.get('lng')} | "
            f"style={lm['era_or_style']} | materials={', '.join(lm['materials_detected'])} | "
            f"context={lm['historical_context']}"
        )
    return "\n".join(lines)
