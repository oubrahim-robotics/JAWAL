from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import AUDIO_CACHE_DIR, DEMO_AUDIO_DIR, get_settings
from app.routers import call, demo, plan, scan, translate

AUDIO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
DEMO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

settings = get_settings()

app = FastAPI(title="jowal API", description="AI-powered cultural heritage vision & storytelling API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan.router)
app.include_router(demo.router)
app.include_router(plan.router)
app.include_router(translate.router)
app.include_router(call.router)

app.mount("/audio", StaticFiles(directory=AUDIO_CACHE_DIR), name="audio")
app.mount("/demo-audio", StaticFiles(directory=DEMO_AUDIO_DIR), name="demo-audio")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "jowal API"}
