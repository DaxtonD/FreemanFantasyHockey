# docker/

Two independent Compose stacks — see [docs/10-self-hosting-deployment.md](../docs/10-self-hosting-deployment.md)
for the full rationale.

- **`docker-compose.yml`** — local development infra only (Postgres, Redis, optional Ollama).
  `apps/web` and `apps/api` run on the host via `pnpm dev`. Start with `pnpm docker:up` from the
  repo root.
- **`docker-compose.selfhost.yml`** — the full, self-hostable stack: builds and runs `api`, `web`
  (nginx), all three `workers/*`, plus Postgres/Redis/optional Ollama. Start with
  `pnpm selfhost:up` from the repo root. This is what a self-hoster (Unraid, plain Docker, etc.)
  actually runs.

Both read variables from the root `.env` (copy `.env.example` first).

## Dockerfiles

- `api.Dockerfile` — builds `apps/api` and its workspace dependencies, then extracts a lean
  production tree via `pnpm deploy --prod` (no devDependencies, no unrelated workspace members).
- `worker.Dockerfile` — the same pattern, parameterized by `--build-arg WORKER_PKG=<package
name>` so it serves all of `workers/*` from one file.
- `web.Dockerfile` — builds the Angular PWA, then serves it via nginx (`web.nginx.conf`), which
  also reverse-proxies `/api/*` and `/socket.io/*` to the `api` container so only one port needs
  to be fronted by your own reverse proxy.
