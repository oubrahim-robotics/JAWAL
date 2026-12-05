# jowal (جوال)

_Formerly ATHAR. This repo is being rebuilt into jowal, a broader smart-tourism travel companion — the scanning/narration feature below is now jowal's "Digital Guide" pillar; more pillars (AI trip planner, local guide directory, homestay directory, trust scores) are being added incrementally._

AI-powered PWA that turns a phone camera into a cultural lens for Casablanca's heritage: dual-mode vision (Macro monuments / Micro craftsmanship), multilingual AI narration, gamified quests, and real user accounts.

## Stack

- **Frontend**: Next.js 16 (App Router) + Tailwind. Landing page, camera capture UI, auth pages, profile. [frontend/](frontend/)
- **Accounts & gamification**: Postgres + Prisma, owned entirely by the Next.js app (email/password auth, JWT session cookie, XP/badges/scan history tied to the account). [frontend/prisma/schema.prisma](frontend/prisma/schema.prisma)
- **AI backend**: FastAPI, stateless. GPT-4o-mini vision for classification + structured JSON, Edge-TTS for free neural narration. The Next.js app also uses OpenAI for its travel chatbot. [backend/](backend/)
- **Grounding DB**: [backend/app/data/landmarks.json](backend/app/data/landmarks.json), real Casablanca landmarks/craft facts the AI is anchored to, to prevent hallucination
- **Demo Mode failsafe**: [backend/app/data/demo/scans.json](backend/app/data/demo/scans.json) + pre-generated MP3s, zero network calls, can't fail on venue Wi-Fi

Why two backends: FastAPI stays a pure, stateless AI inference service (image in, story + audio out). It doesn't know about users or auth. The Next.js app owns accounts, sessions, and gamification state, and calls FastAPI internally for the AI-heavy step. This keeps the AI service swappable/scalable independently and keeps Prisma (a JS-first tool) in the runtime that has the best support for it.

## Quick start

### 1. Database (Postgres)

Any local Postgres works, quickest is Docker:

```bash
docker run -d --name athar-postgres -e POSTGRES_USER=athar -e POSTGRES_PASSWORD=athar_dev_pw -e POSTGRES_DB=athar -p 55432:5432 postgres:16-alpine
```

> Port **55432** (not the default 5432) is used deliberately. If you already run a local Postgres service on 5432, this avoids colliding with it. Adjust `frontend/.env`'s `DATABASE_URL` if you use a different setup.

### 2. Backend (FastAPI, AI service)

```bash
cd backend
python -m venv venv
venv/Scripts/activate        # or `source venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
cp .env.example .env         # then paste your OPENAI_API_KEY into .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health check: `curl http://localhost:8000/api/health`

### 3. Frontend (Next.js, app, auth, gamification)

```bash
cd frontend
npm install
npx prisma migrate dev   # creates the User/ScanRecord/Badge tables
npm run dev
```

Open http://localhost:3000. Config lives in two files (both git-ignored):
- `frontend/.env`: `DATABASE_URL` (Postgres) and `JWT_SECRET` (session signing, change before any real deployment)
- `frontend/.env.local`: `NEXT_PUBLIC_API_URL`, pointing at the FastAPI backend (defaults to `http://localhost:8000`)

## Site structure

- `/`: marketing landing page
- `/register`, `/login`: email/password auth (bcrypt-hashed passwords, JWT in an httpOnly cookie)
- `/scan`: the scanning app (requires login; redirects to `/login?next=/scan` otherwise)
- `/profile`: XP, level, badges, and scan history for the signed-in account

## Two AI modes (inside `/scan`)

- **Live mode**: camera/upload → FastAPI `POST /api/scan` → GPT-4o-mini vision classifies Macro/Micro, extracts facts (grounded against the landmarks DB), writes a persona narrative script → Edge-TTS synthesizes audio → returned to the app → recorded to the account via `POST /api/scans` (Next.js/Prisma). The Jwala chat assistant calls OpenAI from the Next.js server using `OPENAI_API_KEY`.
- **Demo Mode** (toggle in the UI): picks from a fixed landmark list, hits FastAPI `GET /api/demo/scan`, returns pre-cached JSON + a pre-generated static MP3. No OpenAI call, no live TTS call, safe for the live pitch. Still recorded to the account the same way.

## Pitch script coverage

The two Hackathon Deliverable flows from the cahier des charges are pre-generated and ready in Demo Mode:

1. **Macro Test**: Hassan II Mosque → Spanish narration
2. **Micro Test**: Zellige tile → Darija narration, +50 XP, "Habous Master"-style badge

Regenerate demo audio (only needed if you edit `backend/app/data/demo/scans.json`):

```bash
cd backend
venv/Scripts/python scripts/generate_demo_audio.py
```

## Adding more landmarks

Add an entry to `backend/app/data/landmarks.json`. It's used both to ground the live GPT-4o-mini prompt (anti-hallucination) and to power the Demo Mode landmark picker. For a landmark to work in Demo Mode too, add a matching entry (per language) to `backend/app/data/demo/scans.json` and rerun the generation script.

## Gamification & accounts

XP, badges, and scan history are stored in Postgres (via Prisma), tied to the signed-in account. See `frontend/prisma/schema.prisma` for the `User` / `ScanRecord` / `Badge` models, and `frontend/src/app/api/scans/route.ts` for how a finished scan gets recorded. Auth session logic lives in `frontend/src/lib/auth.ts` and `frontend/src/lib/session.ts`.
