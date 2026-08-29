# Deploying Jawal to the VPS (jawal.techermanos.org)

This repo now has everything needed to run in Docker: `backend/Dockerfile`, `frontend/Dockerfile`, and a root `docker-compose.yml` that wires up Postgres, the FastAPI backend, a one-off Prisma migration step, and the Next.js frontend. Nothing here touches your existing `ai-backend` / `admin-frontend` / `pgadmin` stack, this is a fully separate stack on its own ports, reached from nginx the same way `crm.ultex.ma` and `folders.ultex.ma` already are (via `172.17.0.1:<published-port>`).

## 1. Get the code onto the VPS

```bash
git clone <this-repo-url> jawal
cd jawal
```

(or `git pull` if it's already there.)

## 2. Create the real `.env`

```bash
cp .env.example .env
```

Fill in real values:
- `POSTGRES_PASSWORD`: any strong password (this is a dedicated Postgres instance just for Jawal, isolated from your other apps' databases).
- `JWT_SECRET`: `openssl rand -hex 32`
- `ADMIN_PASSWORD`: the one-time key you'll use once at `/admin/setup` to create the first admin account (not a regular login password after that).
- `OPENAI_API_KEY`: your real key (used by the trip planner and the AI scan feature).
- `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_SITE_URL`: leave as `https://jawal.techermanos.org` unless the domain changes.

`.env` is git-ignored, keep it off the repo.

## 3. Build and start the stack

```bash
docker compose up -d --build
```

This builds all three images, starts Postgres, waits for it to be healthy, runs `prisma migrate deploy` once (the `migrate` service exits after it succeeds), then starts the backend and frontend. Published ports (only reachable from the host itself, not the public internet, until nginx proxies to them):
- frontend: `3300` → container port 3000
- backend: `8300` → container port 8000

Check everything is up:
```bash
docker compose ps
curl http://localhost:8300/api/health
curl -I http://localhost:3300
```

## 4. Point nginx at it

Copy the two `server {}` blocks from `infra/nginx-jawal.conf` into `/home/ultex/ultex_workflow/infra/nginx-prod.conf` (same file your `crm.ultex.ma` / `folders.ultex.ma` blocks already live in). Don't overwrite the file, just append these two blocks.

Before reloading nginx with the HTTPS block active, you need a certificate for the new subdomain. Using the same certbot flow your other domains already use (adjust to however certbot actually runs in your setup, e.g. inside a container or directly on the host):

```bash
# Make sure jawal.techermanos.org's DNS A record already points at this VPS first.
certbot certonly --nginx -d jawal.techermanos.org
```

That creates `/etc/letsencrypt/live/jawal.techermanos.org/{fullchain,privkey}.pem`, which is what the HTTPS server block in `infra/nginx-jawal.conf` expects.

Then reload nginx:
```bash
nginx -t && nginx -s reload
# or however you reload it if nginx itself runs in a container:
# docker exec <nginx-container> nginx -t && docker exec <nginx-container> nginx -s reload
```

## 5. First visit

Go to `https://jawal.techermanos.org` and confirm the site loads. Then go to `https://jawal.techermanos.org/admin/setup`, enter the `ADMIN_PASSWORD` you set in `.env` as the setup key, and create your real admin account (see `PROGRESS.md` and `TEST_ACCOUNTS.md` for what this unlocks).

## Redeploying after code changes

```bash
git pull
docker compose up -d --build
```

The `migrate` service re-runs `prisma migrate deploy` on every `up`, it's a no-op if there's nothing new to apply, so this is safe to run every time.

## Notes / things worth knowing

- **Audio cache**: the backend generates narration MP3s on demand (edge-tts) and caches them at `app/data/audio_cache`, persisted via the `jawal_audio_cache` Docker volume. If you ever need to force regeneration, `docker compose down -v` wipes it (and the database too, be careful with `-v`).
- **Demo Mode audio** (the pre-generated, network-independent walkthrough) ships baked into the backend image from `backend/app/data/demo/audio`, already committed to the repo, no regeneration needed unless you edit `backend/app/data/demo/scans.json`.
- **Ports 3300/8300** are a guess that avoids your visible `3050`, `3100`, `8080` usage, double-check nothing else on the VPS already uses them (`ss -tlnp | grep -E '3300|8300'`) before the first `docker compose up`. Change them in both `docker-compose.yml` and `infra/nginx-jawal.conf` together if they collide.
- **Postgres is dedicated to Jawal** in this compose file (its own container, its own volume), not the shared instance your `pgadmin` manages. If you'd rather point Jawal at an existing shared Postgres instead, delete the `db` service from `docker-compose.yml` and change `DATABASE_URL` in `.env` to point at it, dropping the `depends_on: db` conditions accordingly.
