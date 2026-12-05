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
- `OPENAI_API_KEY`: your real key (used by the chatbot, trip planner, and AI scan feature).
- `OPENAI_MODEL`: optional model override for the chatbot (defaults to `gpt-4o-mini`).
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

Confirmed setup on this VPS: nginx runs only as the `ultex_workflow-nginx-proxy-1` container (no nginx binary on the host itself), reading `/home/ultex/ultex_workflow/infra/nginx-prod.conf` (bind-mounted read-only into the container) and certs from `/etc/letsencrypt` (also bind-mounted read-only, host path mirrors the container path exactly). There's no webroot volume mounted into that container, so `--webroot` doesn't work without editing that shared container's volumes, and `--nginx` doesn't work either (plugin not installed, and it would try to edit `nginx-prod.conf` itself). Use `--standalone` instead: it needs nothing but a few seconds of port 80.

**a. Append ONLY the port-80 `server{}` block** from `infra/nginx-jawal.conf` into `nginx-prod.conf` first — not the 443 block yet. The 443 block references a cert that doesn't exist until step (c); appending it early crashes the whole nginx-proxy container (nginx won't start at all if any block's `ssl_certificate` is missing a file), which takes `crm.ultex.ma` and `folders.ultex.ma` down with it too since they share this same container. (This already happened once — see below if you need to recover from it.)

```bash
docker restart ultex_workflow-nginx-proxy-1
docker ps | grep nginx-proxy   # confirm "Up", not "Restarting"
```

**b. Issue the certificate**, stopping/starting the shared nginx container around it (make sure `jawal.techermanos.org`'s DNS A record already points at this VPS first):
```bash
certbot certonly --standalone -d jawal.techermanos.org \
  --pre-hook "docker stop ultex_workflow-nginx-proxy-1" \
  --post-hook "docker start ultex_workflow-nginx-proxy-1"
```
This causes a ~5-15s outage of every domain nginx-proxy serves (Jawal isn't live yet anyway, so it's really just `crm.ultex.ma`/`folders.ultex.ma`/the ai-backend/admin-frontend routes going briefly unreachable) while certbot binds port 80 itself for the HTTP-01 challenge. The `--pre-hook`/`--post-hook` are saved into the renewal config, so certbot's automatic renewal (~every 90 days) repeats this same brief stop/start on its own instead of failing silently against a container it can't reach.

This creates `/etc/letsencrypt/live/jawal.techermanos.org/{fullchain,privkey}.pem`, which the HTTPS server block in `infra/nginx-jawal.conf` expects, and which the nginx-proxy container already has read access to via its existing `/etc/letsencrypt` mount.

**c. Now append the 443 block** from `infra/nginx-jawal.conf` into `nginx-prod.conf` and restart the container for real:
```bash
docker restart ultex_workflow-nginx-proxy-1
docker ps | grep nginx-proxy   # confirm "Up"
```

### Recovering if the container is already crash-looping

If you appended the 443 block before the cert existed (nginx-proxy shows `Restarting` in `docker ps`, and `docker logs ultex_workflow-nginx-proxy-1` shows `cannot load certificate ".../jawal.techermanos.org/fullchain.pem"`): edit `nginx-prod.conf`, delete just that 443 block (keep the 80 block, it's harmless), then `docker restart ultex_workflow-nginx-proxy-1`. That restores the other domains immediately; resume at step (b) above once you're ready.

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
