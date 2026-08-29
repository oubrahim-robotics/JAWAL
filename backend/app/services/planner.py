import json
from math import asin, cos, radians, sin, sqrt

from openai import AsyncOpenAI

from app.config import get_settings
from app.services.database import grounding_context

EARTH_RADIUS_KM = 6371


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    lat1_r, lng1_r, lat2_r, lng2_r = map(radians, [lat1, lng1, lat2, lng2])
    d_lat = lat2_r - lat1_r
    d_lng = lng2_r - lng1_r
    a = sin(d_lat / 2) ** 2 + cos(lat1_r) * cos(lat2_r) * sin(d_lng / 2) ** 2
    return 2 * EARTH_RADIUS_KM * asin(sqrt(a))


def _transport_mode_for_distance(km: float) -> str:
    if km < 1.2:
        return "walk"
    if km < 8:
        return "petit_taxi"
    return "car"


def _apply_transport_modes(plan: dict) -> dict:
    """Transport is computed from real distance between consecutive blocks, not left to the
    model's spatial guesswork, since that's unreliable for an LLM."""
    for day in plan.get("days", []):
        prev_coords: tuple[float, float] | None = None
        for block in day.get("blocks", []):
            lat, lng = block.get("lat"), block.get("lng")
            if prev_coords is None or lat is None or lng is None:
                block["transport_mode"] = "walk"
            else:
                distance = _haversine_km(prev_coords[0], prev_coords[1], lat, lng)
                block["transport_mode"] = _transport_mode_for_distance(distance)
            if lat is not None and lng is not None:
                prev_coords = (lat, lng)
    return plan

RESPONSE_SCHEMA = {
    "type": "json_schema",
    "json_schema": {
        "name": "jowal_trip_plan",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "destination": {"type": "string"},
                "currency": {"type": "string"},
                "total_estimated_cost": {"type": "integer"},
                "budget_note": {"type": "string"},
                "days": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "day_number": {"type": "integer"},
                            "theme": {"type": "string"},
                            "day_total_cost": {"type": "integer"},
                            "blocks": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "time": {"type": "string"},
                                        "title": {"type": "string"},
                                        "description": {"type": "string"},
                                        "category": {
                                            "type": "string",
                                            "enum": [
                                                "culture",
                                                "history",
                                                "gastronomy",
                                                "nature",
                                                "shopping",
                                                "nightlife",
                                                "photography",
                                                "heritage",
                                                "adventure",
                                                "family",
                                                "transport",
                                                "rest",
                                            ],
                                        },
                                        "estimated_cost": {"type": "integer"},
                                        "landmark_id": {"type": ["string", "null"]},
                                        "lat": {"type": "number"},
                                        "lng": {"type": "number"},
                                    },
                                    "required": [
                                        "time",
                                        "title",
                                        "description",
                                        "category",
                                        "estimated_cost",
                                        "landmark_id",
                                        "lat",
                                        "lng",
                                    ],
                                    "additionalProperties": False,
                                },
                            },
                        },
                        "required": ["day_number", "theme", "day_total_cost", "blocks"],
                        "additionalProperties": False,
                    },
                },
            },
            "required": ["destination", "currency", "total_estimated_cost", "budget_note", "days"],
            "additionalProperties": False,
        },
    },
}

SYSTEM_PROMPT = """You are jowal (جوال), an AI trip planner for Casablanca, Morocco.

Build a realistic, walkable day-by-day itinerary from the traveler's stated duration, daily budget, and \
interests. Ground activities in the verified local database below whenever relevant, using each entry's "id" as \
the block's landmark_id so the app can link back to it. If you suggest something not in the database (a meal, a \
rest stop, a generic shopping street), leave landmark_id null and keep it plausible and generic rather than \
inventing a specific named business that may not exist.

VERIFIED DATABASE:
{grounding}

Field guidance:
- Write everything (theme, title, description, budget_note) in {language_label} ({language_code}).
- Each day should have 4-6 time blocks spanning roughly 09:00-21:00, including at least one meal block.
- category must reflect the block's dominant nature; prefer categories the traveler picked as interests when a \
reasonable fit exists, but don't force a bad fit.
- estimated_cost is in the given currency, per person, integer, 0 for free activities.
- day_total_cost is the sum of that day's block costs. total_estimated_cost is the sum across all days.
- budget_note: one short sentence noting whether the plan fits the stated daily budget, and by how much.
- Keep descriptions to 1-2 concise sentences, written for someone deciding whether to go, not a narration script.
- lat/lng: every block needs real-world coordinates for Casablanca so the app can plot the day's route on a map. \
If landmark_id matches a database entry, reuse that entry's lat/lng exactly. Otherwise give your best real-world \
estimate for where that kind of place would actually be (a real Casablanca neighborhood's coordinates near the \
day's other stops, not a repeated city-center default). Never skip this, a meal or rest block still needs a \
plausible coordinate near the activity before and after it.
"""


async def generate_trip_plan(
    days: int,
    daily_budget: int,
    currency: str,
    interests: list[str],
    language_code: str,
    language_label: str,
) -> dict:
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    system_prompt = SYSTEM_PROMPT.format(
        grounding=grounding_context(),
        language_label=language_label,
        language_code=language_code,
    )

    interests_text = ", ".join(interests) if interests else "no particular preference, keep it well-rounded"
    user_text = (
        f"Plan a {days}-day trip to Casablanca. Daily budget: {daily_budget} {currency} per person. "
        f"Interests: {interests_text}."
    )

    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_text},
        ],
        response_format=RESPONSE_SCHEMA,
        max_tokens=2500,
    )

    plan = json.loads(response.choices[0].message.content)
    return _apply_transport_modes(plan)
