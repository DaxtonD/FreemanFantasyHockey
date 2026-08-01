# Build context: repository root (see docker-compose.selfhost.yml). Multi-stage: build the
# whole workspace once, then extract just apps/api and its resolved dependency graph via
# `pnpm deploy` so the runtime image never carries devDependencies or unrelated workspace
# members (apps/web, other workers) — see docs/10-self-hosting-deployment.md.

FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY . .
# prisma generate (run by @freeman/database's build script) only needs a syntactically valid
# DATABASE_URL — it never connects to a real database at build time. .env.example is tracked in
# git and always present in the build context; the real .env is deliberately excluded via
# .dockerignore and never enters the image.
RUN cp .env.example .env
RUN pnpm install --frozen-lockfile
RUN pnpm --filter "@freeman/api..." run build
RUN pnpm --filter @freeman/api deploy --prod /out

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out ./
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.API_PORT||3000)+'/api/v1/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--enable-source-maps", "dist/main.js"]
