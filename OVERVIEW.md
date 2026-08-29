# Jawal (جوال) — Team Overview & Demo Script

_For building the team PPT. Covers what the app is, what's built, and a walkthrough script for a live demo._

---

## 1. One-liner

**Jawal is an AI-powered smart-tourism platform for Casablanca**: a phone-camera cultural guide plus three local marketplaces (Guides, Stays, Services), an AI trip planner, and QR-code discovery — all in one app, in 8 languages.

Formerly "ATHAR," started as a hackathon PWA (AI camera-scan of monuments) and has grown into a full two-sided marketplace platform.

**Target users**: 18–30-year-old local youth and international tourists visiting Casablanca.

---

## 2. The problem

- Tourists rely on static, boring text guides or generic apps that don't know local context.
- Discovering trustworthy local guides, homestays, or services (drivers, cleaners, photographers) is fragmented — no single place to find, message, book, and review them.
- Local youth (guides, hosts, service providers) have no easy digital storefront to reach tourists directly.

---

## 3. Product pillars

### A. Digital Guide (the original AI scanner)
Point your phone at a monument or craft detail and get an instant, spoken explanation.
- **Macro-Scan**: full building facades (e.g. Cinéma Rialto, Hassan II Mosque) → history, architecture, era.
- **Micro-Scan**: close-up details (zellige, stucco, cedar wood) → materials, artisanal technique, cultural meaning.
- **Multilingual narration**: Darija, Standard Arabic, English, French, Spanish, German, Italian, Mandarin — generated as natural speech (Edge-TTS), not just subtitles.
- **Gamification**: XP, badges (e.g. "Habous Master"), unlocked by scanning real, verified landmarks.
- **Grounded, not hallucinated**: every fact is checked against a curated local landmarks database before the AI narrates it.

### B. AI Trip Planner
Tell it your number of days, budget, and interests → get a day-by-day Casablanca itinerary.
- Every stop has real coordinates and a suggested transport mode (walk / petit taxi / tram / bus / car) — computed from actual distance between stops, not guessed by the AI, so the suggestions stay realistic.
- Rendered as an interactive map with a numbered route per day, plus the list view.
- Auto-saved to the tourist's account under "My trips."

### C. Local Guides marketplace
A directory of real, vetted local guides.
- Guides register, set their area/languages/specialties/daily rate, and go live only after **admin approval**.
- Tourists browse, message the guide directly, and book a multi-day tour (mock payment for now).
- Reviews are **earned, not free**: you can only review a guide you've actually messaged first.

### D. Local Stays marketplace
Same model, for homestays/rooms.
- A host can list multiple stays, each independently approved by an admin.
- Tourists browse, message the host, book by check-in/check-out/guest count, pay (mock).

### E. Local Services marketplace
Same model again, for everything else: drivers, cleaners, photographers, etc.
- Priced per hour / day / or job, whichever fits the service.
- Same message → review → book → pay flow as Guides and Stays.

### F. QR discovery
Physical QR codes (on a landmark plaque, a guide's badge, a stay's door) that open straight into the app.
- Scan → landmark opens the Digital Guide scan result instantly (no camera scan needed), or a guide/stay profile opens directly.
- Works for someone who was never going to download-and-figure-out the app on their own — one scan, instant content.

### G. Trust & moderation
- Every guide, stay, and service listing starts `PENDING` and is invisible to the public until an admin reviews and approves it.
- A real multi-admin system: **Super Admins** (full control, can invite/remove other admins) and **Moderators** (can approve listings and manage users, can't touch admin accounts).
- Reviews are gated on actual contact, so ratings reflect real interactions, not drive-by reviews.

---

## 4. How it's built (for the tech slide)

- **Frontend**: Next.js (React), one app serving tourists, guides, hosts, providers, and admins — each with their own separate login system.
- **AI backend**: a dedicated FastAPI service — GPT-4o-mini for vision classification, itinerary generation, and narration scripting; Edge-TTS for free, realistic neural voice synthesis.
- **Database**: PostgreSQL.
- **Messaging**: lightweight polling-based chat (no complex realtime infra needed) shared across all three marketplaces.
- **8 languages**, including full right-to-left support for Arabic and Darija.
- **Deployed and live** in Docker containers on our own infrastructure at **jawal.techermanos.org**.

---

## 5. What's intentionally not real yet

Transparency for the pitch — these are deliberate scope decisions, not bugs:
- **Payments are mock**: booking flow, checkout UI, and "paid" status all work, but no real money moves yet. Wiring in a real payment provider is a scoped next step.
- **Casablanca only** for now — the trip planner and grounding database are city-specific; expanding to other cities is a straightforward data-expansion task, not a rebuild.

---

## 6. Live demo script (for the pitch / team walkthrough)

No login needed for the first part — great for a stage demo or a screen-share with the team.

### Part 1 — Digital Guide, no login, no network risk (2 min)
1. Go to **`/demo`** (public, no account needed).
2. Run the **Macro Test**: pick Hassan II Mosque → narration plays in Spanish (or any language) → shows architectural history.
3. Run the **Micro Test**: pick a Zellige tile → narration switches to Darija → explains the artisanal technique → awards XP live.
4. This uses pre-cached demo data by design, so it **can't fail on bad wifi** — safe for any stage or client call.

### Part 2 — The full account experience (5-8 min)
Use the ready-made test accounts (see `TEST_ACCOUNTS.md`), all password `password123`:

| Role | Login | What to show |
|---|---|---|
| Tourist | `/login` → `tourist@jowal.com` | Browse `/guides`, `/stays`, `/services`; message a guide |
| Guide | `/guide/login` → `testguide@jowal.com` | Reply in dashboard; see conversation, bookings |
| Host | `/host/login` → `testhost@jowal.com` | Their stay listing, dashboard stats |
| Provider | `/provider/login` → `testprovider@jowal.com` | Their service listing, dashboard stats |

Suggested flow:
1. As **tourist**: browse the Guides directory → open a profile → send a message.
2. Switch to **guide** (incognito window) → reply.
3. Back as **tourist**: leave a review (only unlocks after messaging — point this out, it's a deliberate trust feature) → click "Book this guide" → walk through the mock checkout.
4. Show `/plan` — generate a live AI itinerary for "2 days, budget 500 MAD, interested in history and food."
5. Show an admin view (once your own admin account exists via `/admin/setup`): the approval queue, live stats dashboard, QR code generator.

### Part 3 — QR discovery (30 sec, optional, needs a printed/displayed QR)
1. Generate a QR code for a landmark from `/admin/qr`.
2. Scan it with a phone → lands directly on that landmark's scan result, no login, no camera work needed.

---

## 7. Roadmap (for a "what's next" slide)

Already shipped, in order: Rebrand → AI Trip Planner → Local Guides → Local Stays → Trust/Reviews → Mock Payments → QR Discovery → Full Admin Roles → Local Services.

Next up:
- **Real payments** (Stripe or similar) — replacing the mock checkout.
- **Multi-city expansion** — beyond Casablanca.
