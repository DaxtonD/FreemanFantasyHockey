# Build context: repository root. Shared by all workers/* — pass WORKER_PKG to select one, e.g.
# docker build -f docker/worker.Dockerfile --build-arg WORKER_PKG=@freeman/worker-yahoo-sync .
# See docs/09-background-workers.md and docs/10-self-hosting-deployment.md.

FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
ARG WORKER_PKG
COPY . .
RUN cp .env.example .env
RUN pnpm install --frozen-lockfile
RUN pnpm --filter "${WORKER_PKG}..." run build
RUN pnpm --filter "${WORKER_PKG}" deploy --prod /out

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out ./
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "const fs=require('node:fs');try{const age=Date.now()-Number(fs.readFileSync('/tmp/worker-heartbeat','utf8'));process.exit(age<60000?0:1)}catch{process.exit(1)}"
CMD ["node", "--enable-source-maps", "dist/index.js"]
