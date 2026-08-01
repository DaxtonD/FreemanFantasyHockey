# Self-Hosting & Deployment

Freeman Fantasy Hockey is built to be **self-hostable first-class**, not as an afterthought. A
single self-hoster running the stack on a home NAS (Unraid, TrueNAS, plain Docker on a mini PC) is
a primary target user, not an edge case — the same images and compose files are what a larger
managed deployment would run, just with different volume/network settings.

## What this means architecturally

- **Every configuration value is an environment variable**, validated at boot (see
  [04-backend-architecture.md](04-backend-architecture.md)) — nothing is hard-coded to a hostname,
  port, or path that only makes sense in one deployment topology.
- **No feature requires an external cloud dependency to function.** AI defaults to a self-hosted
  Ollama container (see [07-ai-architecture.md](07-ai-architecture.md)); the only unavoidable
  external dependency is Yahoo's API itself, because Yahoo is the data source being integrated.
- **All state lives in named volumes**, never in the container filesystem, so a container
  update/recreate (routine on Unraid via Community Applications) never loses data.
- **Images are `linux/amd64` and `linux/arm64` multi-arch** so the stack runs on typical Unraid/NAS
  hardware as well as ARM-based home servers.

## Two compose files, two purposes

`docker/` contains:

- **`docker-compose.yml`** — local **development** infra only: Postgres, Redis, Ollama. `apps/web`
  and `apps/api` run on the host via `pnpm dev` against these containers, so developers get fast
  rebuilds/HMR without containerizing the app itself during development.
- **`docker-compose.selfhost.yml`** — the full, self-hostable **production** stack: `api`, `web`
  (served via Nginx), `yahoo-sync`, `projections`, `notifications`, `postgres`, `redis`, `ollama`,
  built from the `Dockerfile` in each app/worker. This is the file a self-hoster (or a
  future Unraid Community Applications template) actually runs.

Both read from the same `.env` (see `.env.example` at repo root) so the variable names a
self-hoster configures are identical to what a developer already has running locally.

## Unraid-specific conventions

- All persistent volumes are documented to map cleanly onto Unraid's `appdata` convention:

  | Volume                     | Suggested Unraid path                       |
  | -------------------------- | ------------------------------------------- |
  | Postgres data              | `/mnt/user/appdata/freeman-hockey/postgres` |
  | Redis data (AOF, optional) | `/mnt/user/appdata/freeman-hockey/redis`    |
  | Ollama models              | `/mnt/user/appdata/freeman-hockey/ollama`   |

- Every long-running service defines a container **healthcheck** and `restart: unless-stopped`,
  matching what Unraid's Docker UI surfaces as container health and expects for auto-restart.
- No service assumes it owns port 80/443 — `web` and `api` publish on configurable high ports
  (`WEB_PORT`, `API_PORT`) so a self-hoster fronts them with whatever reverse proxy they already
  run (Nginx Proxy Manager, SWAG, Traefik are all common on Unraid). Reverse-proxy configuration
  itself is left to the self-hoster's existing setup rather than bundled, since that choice is
  personal infrastructure, not part of this platform.
- Ollama is optional at the compose level (`OLLAMA_BASE_URL` can point at an Ollama instance the
  self-hoster already runs elsewhere on their network, e.g. a GPU-equipped box) — see
  [07-ai-architecture.md](07-ai-architecture.md) on graceful degradation when AI is unavailable.
- An **Unraid Community Applications template (XML)** is planned but out of scope for this
  foundation phase — see [11-roadmap-mvp.md](11-roadmap-mvp.md). The compose file is written so
  producing that template later is a mechanical translation, not a redesign.

## Resource guidance

- **Postgres/Redis**: modest (1 vCPU / 512MB–1GB each is sufficient for a handful of leagues).
- **Ollama**: the only resource-heavy piece. CPU-only inference works but is slow; a self-hoster
  with a GPU should pass it through to the Ollama container. Because `OLLAMA_BASE_URL` is just
  config, Ollama does not have to run in the same compose stack or even the same machine.
- **api/web/workers**: lightweight Node processes; the `projections` worker is the most
  CPU-intensive during nightly recompute and NHL ingestion windows.

## Backup

- **Postgres is the only data that must be backed up** — a standard `pg_dump`/volume snapshot of
  the Postgres volume is sufficient to fully restore the platform's state (Yahoo tokens excepted —
  see below).
- Redis holds only cache and queues; it is safe to lose on restart by design (see
  [03-database-design.md](03-database-design.md)) and does not need backing up.
- Ollama's volume holds downloaded models only, re-fetchable, not user data.
- Yahoo OAuth tokens are stored encrypted in Postgres, so a Postgres restore also restores Yahoo
  connectivity without re-authenticating — the encryption key itself (`TOKEN_ENCRYPTION_KEY` env
  var) must be backed up alongside the database or Yahoo accounts will need to be re-linked.

## Environment variables

See `.env.example` at the repository root for the full, documented list. Categories: core
(`NODE_ENV`, ports), Postgres, Redis, AI (`AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`), Yahoo
OAuth (`YAHOO_CLIENT_ID`, `YAHOO_CLIENT_SECRET`, `YAHOO_REDIRECT_URI`), Web Push (`VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY`), and security (`SESSION_SECRET`, `TOKEN_ENCRYPTION_KEY`).
