# Jawal (جوال): build progress

Formerly ATHAR. Started as a hackathon PWA (AI camera-scan of Casablanca monuments, multilingual narration, gamification) and is being expanded into a broader smart-tourism platform. This doc tracks what's built, how it's wired together, and what's still parked for a later decision.

Roadmap agreed so far: **Rebrand → AI Trip Planner → Local Guide directory → Local Stay directory → Trust/Score → Mock Payments → QR discovery → Full admin roles → Local Services directory → (parked: real Payments)**.

**Action needed:** the admin login just changed from a single shared password to real accounts, and no admin account exists yet, run the one-time setup below before `/admin/login` will work for anyone.
> Visit `/admin/setup`, enter the `ADMIN_PASSWORD` from `frontend/.env` as the one-time setup key, and create your own super admin email/password. `ADMIN_PASSWORD` is not a login password anymore after that, it only unlocks this one bootstrap step.

Note: the admin dashboard, guide/host dashboards, and several auth/profile pages have also been actively redesigned in parallel (sidebar nav, charts, lucide-react icons, password change, user management) beyond what's tracked phase-by-phase below; this doc covers the functional building blocks, not the latest visual pass.

---

## Done

### Phase 0: Rebrand (ATHAR → Jawal)
- Palette and logo replaced site-wide, derived from the real logo file in `frontend/public/`.
- All UI text and metadata (title, manifest, icons) rebranded across all 8 locales.

### Phase 1: AI Trip Planner
- `backend/app/services/planner.py`: GPT-4o-mini itinerary generation, grounded against `backend/app/data/landmarks.json` (same anti-hallucination pattern as the scanner).
- `POST /api/plan` (FastAPI) → `/plan` page (Next.js): pick days / daily budget / currency / interests → day-by-day itinerary, auto-saved to the signed-in tourist's account.
- `TripPlan` Prisma model. "My trips" section on `/profile`.
- **Route map + transport**: every block now carries `lat`/`lng` and a `transport_mode` (walk/petit_taxi/tram/bus/car). `backend/app/data/landmarks.json` was given real coordinates for its six grounded entries; the model estimates coordinates for its own suggestions (a café, a park) too, required (not nullable) after an early test showed it defaulting to null too often. `transport_mode` is deliberately **not** left to the LLM: it's computed server-side in `planner.py` from the actual haversine distance between consecutive blocks (under 1.2km walk, up to 8km petit taxi, further by car) since asking GPT-4o-mini to reason about real-world distance was unreliable in testing (it kept saying "walk" for a genuine 1.8km gap). The result page renders a Leaflet/OpenStreetMap route (`TripRouteMap.tsx`, dynamically imported client-side, numbered markers, one dashed polyline color per day) plus a transport icon next to each block in the itinerary list.

### Phase 2: Local Guide directory
- **Guides are a fully separate account system** from tourists: own registration/login/session (`frontend/src/lib/guideAuth.ts`, `guideSession.ts`, cookie `athar_guide_session`), not a role on the tourist `User` table.
- New guide signups start `PENDING` and are invisible on the public site until an admin approves them.
- `/guides` (public directory, approved only) → `/guides/[id]` (profile + "Message this guide").
- `/guide/register`, `/guide/login`, `/guide/dashboard` (profile, conversations, reviews, settings).

### Phase 3: Local Stay directory
- Same pattern again, one level deeper: **hosts** are a third separate account system (`hostAuth.ts`/`hostSession.ts`, cookie `athar_host_session`). A host can list **multiple stays**; each stay has its own `PENDING → APPROVED/REJECTED` status (editing an approved stay resets it to `PENDING` for re-review).
- `/stays` (public, approved only) → `/stays/[id]` → "Message this host".
- `/host/register`, `/host/login`, `/host/dashboard` (tabs: My stays / Messages).

### Messaging (built alongside Phases 2 & 3)
- Polling-based (~3s), not websockets, so no new realtime infra is needed.
- Two parallel tracks: `Conversation`/`Message` (tourist ↔ guide) and `StayConversation`/`StayMessage` (tourist ↔ host), sharing one UI component (`ChatThread.tsx`, switched via a `kind` prop) instead of duplicating the thread view.
- Tourist inbox at `/messages` (both kinds, sectioned). Guide/host inboxes live inside their own dashboards.

### Admin
- **Not** tied to a tourist account: its own session (cookie `athar_admin_session`, see `frontend/src/lib/adminAuth.ts`), now backed by **real accounts** in an `Admin` table rather than one shared password.
- `/admin/login` → `/admin` dashboard, a full sidebar layout: **Overview** (live counts and growth charts), **Users**, **Guides**, **Stays** (approve/reject/delete, detail modal), **QR Codes**, and (super admins only) **Admins**.

### Full admin roles
- Two roles: `SUPER_ADMIN` and `MODERATOR`. Moderators get the full working dashboard (approve guides/stays, manage users, generate QR codes) but can't see or touch the `/admin/admins` page or its API, only a super admin can invite/promote/demote/remove other admins (and can't demote or delete themselves, to avoid locking everyone out).
- **Bootstrap flow**: since there's no admin identity to seed from (the old scheme was just a shared password, no email), the first super admin is created via `/admin/setup`, gated by the existing `ADMIN_PASSWORD` env var used as a one-time setup key. Once one admin account exists, `/admin/setup` refuses to create another, all further admins are invited from inside `/admin/admins` by a super admin. `ADMIN_PASSWORD` itself is never checked again after that.
- Verified live end-to-end: setup blocked with the wrong key, blocked a second time once an admin exists, a moderator confirmed to see the working pages but get 403 on every admins-management endpoint and page, and a super admin confirmed unable to demote or delete their own account.

### Phase 4: Trust / Score
- `GuideReview` / `StayReview` Prisma models: 1-5 stars + optional comment, one per tourist per guide/stay (resubmitting **edits** the existing review, doesn't duplicate).
- **Gated on actual contact**: a tourist can only review a guide/host they've already messaged, since there was no booking/payment completion event to anchor "real interaction" to at the time this was built, so an existing conversation was used as the proxy instead.
- Average rating + review count shown on directory cards and detail pages, via a shared `ReviewSection.tsx` component (same `kind` prop pattern as `ChatThread`).

### Mock Payments (bookings, no real money)
- `GuideBooking` / `StayBooking` Prisma models. A guide sets a `dailyRate` (+ `currency`) in their dashboard; total price for a guide booking is `dailyRate × days`. A stay's total is `pricePerNight × nights`, with guest count validated against the stay's `capacity`.
- Tourist flow: "Book this guide" / "Book this stay" on the detail page → inline date/day (or check-in/check-out/guests) form → creates a `PENDING_PAYMENT` booking → redirects to `/checkout/guide/[id]` or `/checkout/stay/[id]`.
- Checkout is an explicitly **mock** payment: a card-shaped form (number/expiry/CVC, no real validation) that, on submit, waits ~900ms to feel real, then just flips the booking to `PAID`. No payment provider, no real card is ever charged (`t.checkout.mockNotice` says this on the page itself).
- Bookings show up on the tourist's `/profile` ("My bookings", both kinds, with a resume-checkout link while still `PENDING_PAYMENT`) and feed the "Paid bookings" / "Revenue" stats already wired into the guide/host dashboards.
- This is the full extent of "payments" right now: no real provider, no refunds, no cancellation flow beyond the `CANCELLED` status existing in the schema unused.

### QR discovery
- `QrCode` Prisma model: a short random `code`, a `targetType` (`LANDMARK` | `GUIDE` | `STAY`), and a `targetId`. Deliberately generic rather than picking just one, since a physical QR sticker could reasonably point at a landmark, a guide's badge, or a stay's welcome sign.
- `/admin/qr`: pick a type, pick a target (landmarks come live from FastAPI's `GET /api/demo/landmarks`, guides/stays from the approved list), generates a code and renders its QR image client-side (`qrcode` npm package, no external QR API).
- `/qr/[code]` (public, no auth): looks up the code, increments its scan count, and redirects: `GUIDE` → `/guides/[id]`, `STAY` → `/stays/[id]`, `LANDMARK` → `/scan?landmark=<id>` which auto-enables Demo Mode and immediately shows that landmark's scan result (no camera needed, works for a printed plaque).
- An unauthenticated tourist scanning a landmark QR gets bounced to `/login?next=/scan?landmark=<id>` and lands back on the right landmark after logging in, the query param survives the round-trip (this was a real bug I caught and fixed: the old `/scan` redirect hardcoded `next=/scan` and would have silently dropped the landmark).
- Invalid/deleted codes show a small localized "not valid" message instead of a raw 404.

### Local Services directory
- A third marketplace pillar, same shape as Guides and Stays: **service providers** (drivers, cleaners, photographers, anyone) are a fourth fully separate account system (`providerAuth.ts`/`providerSession.ts`, cookie `athar_provider_session`). A provider can list **multiple services**, each `PENDING → APPROVED/REJECTED` by an admin (`/admin/services`) before it's public.
- `/services` (public, approved only) → `/services/[id]` → message the provider, leave a review (same message-first gate as guides/stays), and book.
- Pricing is a `price` + `priceUnit` (`hour` | `day` | `job`) rather than a single rate, since a driver, a cleaner, and a photographer don't bill the same way. Booking asks for a quantity of that unit and an optional preferred date, total is `price × quantity`, and goes through the same mock checkout as guide/stay bookings (`/checkout/service/[id]`).
- Reused rather than duplicated: `ChatThread`, `ReviewSection`, and `MockCheckoutForm` all took a third `kind: "service"` value instead of getting service-specific copies; `AuthSplit` (the register/login page shell) got a fourth `"provider"` variant; the provider dashboard reuses the same `DashboardShell` component the guide and host dashboards use.
- `/provider/register`, `/provider/login`, `/provider/dashboard` (tabs: My services / Messages).
- Verified live end-to-end: provider registration, service creation (pending), admin approval, message-gated review (403 before messaging, succeeds after), booking price math, mock payment, double-pay guard, and every new page rendering.

### Also shipped earlier in this repo's history
- Full 8-language i18n (en, fr, es, de, it, zh, ar, ary) with RTL for ar/ary, cookie-based (no URL locale prefixing).
- LAN networking fixed for phone testing (Next.js `allowedDevOrigins`, CORS, Windows Firewall rule).
- Original ATHAR scanner (Macro/Micro AI vision + narration + XP/badges) still fully intact as the "Digital Guide" pillar.

---

## Not done yet (parked, needs a decision before starting)

- **Real payments**: mock checkout exists (see above), but no real provider is wired in (Stripe or otherwise). Turning it real is a distinct, higher-stakes decision (liability, refunds, disputes).
- **Multi-city**: everything (grounding DB, trip planner, guides, stays) is Casablanca-only right now.

## Known rough edges / deliberate shortcuts

- `ADMIN_PASSWORD=admin123` in `frontend/.env` is a placeholder and is now only a one-time bootstrap key for `/admin/setup` (see Admin/Full admin roles above), not a login password; change it before this goes anywhere near production.
- Guide/host/stay `photoUrl` fields are plain text URL inputs; there's no image upload pipeline yet.
- No availability calendar for stays: a booking's dates aren't checked against other bookings for the same stay, so double-booking the same nights is currently possible.
- Payments are entirely mock: no real charge, no refund path, no dispute handling. Treat `PAID` as "the tourist clicked pay," not as settled money.
- Admin dashboard UI itself is English-only by design (internal tool, not public-facing); everything tourist/guide/host-facing is fully translated.

## Environment variables reference

**`backend/.env`** (copy from `.env.example`):
- `OPENAI_API_KEY`, `OPENAI_MODEL` (defaults to `gpt-4o-mini`), `CORS_ORIGINS`

**`frontend/.env`** (git-ignored):
- `DATABASE_URL`: Postgres connection string
- `JWT_SECRET`: signs tourist/guide/host/admin session cookies (all four use this same secret with a different `kind` claim)
- `ADMIN_PASSWORD`: one-time bootstrap key for `/admin/setup` (creates the first super admin); not used for regular admin login anymore

**`frontend/.env.local`** (git-ignored):
- `NEXT_PUBLIC_API_URL`: where the FastAPI backend is reachable (LAN IP for phone testing)
