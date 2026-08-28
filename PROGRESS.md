# Jawal (جوال): build progress

Formerly ATHAR. Started as a hackathon PWA (AI camera-scan of Casablanca monuments, multilingual narration, gamification) and is being expanded into a broader smart-tourism platform. This doc tracks what's built, how it's wired together, and what's still parked for a later decision.

Roadmap agreed so far: **Rebrand → AI Trip Planner → Local Guide directory → Local Stay directory → Trust/Score → (parked: QR discovery, Payments, Full admin roles)**.

---

## Done

### Phase 0: Rebrand (ATHAR → Jawal)
- Palette and logo replaced site-wide, derived from the real logo file in `frontend/public/`.
- All UI text and metadata (title, manifest, icons) rebranded across all 8 locales.

### Phase 1: AI Trip Planner
- `backend/app/services/planner.py`: GPT-4o-mini itinerary generation, grounded against `backend/app/data/landmarks.json` (same anti-hallucination pattern as the scanner).
- `POST /api/plan` (FastAPI) → `/plan` page (Next.js): pick days / daily budget / currency / interests → day-by-day itinerary, auto-saved to the signed-in tourist's account.
- `TripPlan` Prisma model. "My trips" section on `/profile`.

### Phase 2: Local Guide directory
- **Guides are a fully separate account system** from tourists: own registration/login/session (`frontend/src/lib/guideAuth.ts`, `guideSession.ts`, cookie `athar_guide_session`), not a role on the tourist `User` table.
- New guide signups start `PENDING` and are invisible on the public site until an admin approves them.
- `/guides` (public directory, approved only) → `/guides/[id]` (profile + "Message this guide").
- `/guide/register`, `/guide/login`, `/guide/dashboard` (edit profile, view conversations).

### Phase 3: Local Stay directory
- Same pattern again, one level deeper: **hosts** are a third separate account system (`hostAuth.ts`/`hostSession.ts`, cookie `athar_host_session`). A host can list **multiple stays**; each stay has its own `PENDING → APPROVED/REJECTED` status (editing an approved stay resets it to `PENDING` for re-review).
- `/stays` (public, approved only) → `/stays/[id]` → "Message this host".
- `/host/register`, `/host/login`, `/host/dashboard` (tabs: My stays / Messages).

### Messaging (built alongside Phases 2 & 3)
- Polling-based (~3s), not websockets, so no new realtime infra is needed.
- Two parallel tracks: `Conversation`/`Message` (tourist ↔ guide) and `StayConversation`/`StayMessage` (tourist ↔ host), sharing one UI component (`ChatThread.tsx`, switched via a `kind` prop) instead of duplicating the thread view.
- Tourist inbox at `/messages` (both kinds, sectioned). Guide/host inboxes live inside their own dashboards.

### Admin
- **Not** tied to a tourist account anymore: its own password-gated session (`ADMIN_PASSWORD` env var, cookie `athar_admin_session`, see `frontend/src/lib/adminAuth.ts`).
- `/admin/login` → `/admin` dashboard with a sidebar: **Overview** (live counts: pending/approved guides & stays, tourists, hosts, trip plans generated), **Guides**, **Stays** (approve/reject each).

### Phase 4: Trust / Score
- `GuideReview` / `StayReview` Prisma models: 1-5 stars + optional comment, one per tourist per guide/stay (resubmitting **edits** the existing review, doesn't duplicate).
- **Gated on actual contact**: a tourist can only review a guide/host they've already messaged, since there's no booking/payment completion event yet to anchor "real interaction" to, so an existing conversation is used as the proxy. Enforced server-side in `POST /api/guides/[id]/reviews` and `POST /api/stays/[id]/reviews`.
- Average rating + review count shown on directory cards and detail pages, via a shared `ReviewSection.tsx` component (same `kind` prop pattern as `ChatThread`).

### Also shipped earlier in this repo's history
- Full 8-language i18n (en, fr, es, de, it, zh, ar, ary) with RTL for ar/ary, cookie-based (no URL locale prefixing).
- LAN networking fixed for phone testing (Next.js `allowedDevOrigins`, CORS, Windows Firewall rule).
- Original ATHAR scanner (Macro/Micro AI vision + narration + XP/badges) still fully intact as the "Digital Guide" pillar.

---

## Not done yet (parked, needs a decision before starting)

- **QR discovery infra**: what a scanned QR code actually resolves to (a scan result? a guide profile? a stay?) isn't decided.
- **Payments**: no provider chosen (Stripe or otherwise), no booking/checkout flow for stays or guide sessions. Biggest scope/liability jump of the three.
- **Full admin roles**: today there's exactly one shared admin password, no per-admin accounts or permission levels. Fine for one moderator, not for a team.
- **Multi-city**: everything (grounding DB, trip planner, guides, stays) is Casablanca-only right now.

## Known rough edges / deliberate shortcuts

- `ADMIN_PASSWORD=admin123` in `frontend/.env` is a placeholder; change it before this goes anywhere near production.
- Guide/host/stay `photoUrl` fields are plain text URL inputs; there's no image upload pipeline yet.
- No booking/availability calendar for stays: a stay is either listed or it isn't, with no date-based availability.
- Admin dashboard UI itself is English-only by design (internal tool, not public-facing); everything tourist/guide/host-facing is fully translated.

## Environment variables reference

**`backend/.env`** (copy from `.env.example`):
- `OPENAI_API_KEY`, `OPENAI_MODEL` (defaults to `gpt-4o-mini`), `CORS_ORIGINS`

**`frontend/.env`** (git-ignored):
- `DATABASE_URL`: Postgres connection string
- `JWT_SECRET`: signs tourist/guide/host/admin session cookies (all four use this same secret with a different `kind` claim)
- `ADMIN_PASSWORD`: the single shared admin login password

**`frontend/.env.local`** (git-ignored):
- `NEXT_PUBLIC_API_URL`: where the FastAPI backend is reachable (LAN IP for phone testing)
