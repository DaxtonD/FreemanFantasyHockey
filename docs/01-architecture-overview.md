# Architecture Overview

## System shape

```mermaid
flowchart LR
    subgraph Client
        WEB["apps/web\nAngular PWA"]
    end

    subgraph Backend
        API["apps/api\nNestJS REST + WebSocket"]
    end

    subgraph Data
        PG[(PostgreSQL)]
        REDIS[(Redis\ncache + queues)]
    end

    subgraph Workers["workers/*"]
        YSYNC[yahoo-sync]
        PROJ[projections]
        NOTIF[notifications]
    end

    subgraph External
        YAHOO[Yahoo Fantasy API]
        NHL[NHL Data Sources]
        AI[Ollama / AI Provider]
    end

    WEB <--> |REST + WS| API
    API --> PG
    API --> REDIS
    API --> AI
    Workers --> PG
    Workers --> REDIS
    Workers --> AI
    YSYNC --> YAHOO
    Workers -.->|NHL ingestion| NHL
    REDIS <--> |BullMQ queues| Workers
```

`apps/web` and `apps/api` are the only two long-running processes a user-facing request touches.
Everything else — data ingestion, projections, AI explanations, notifications — happens in
`workers/*`, decoupled via Redis-backed queues so the API never blocks on Yahoo, NHL data
providers, or AI inference.

## Monorepo layout

```
ffhockey/
├── apps/
│   ├── web/            Angular PWA (frontend)
│   └── api/             NestJS (REST + WebSocket backend)
├── packages/
│   ├── domain/          Framework-agnostic entities, value objects, bounded-context types
│   ├── contracts/       DTOs / zod schemas shared between web, api, and workers
│   ├── analytics/       Valuation, projection, matchup and recommendation engine contracts + logic
│   ├── ai/               AIProvider abstraction (OllamaProvider today, cloud providers later)
│   └── database/        Prisma schema, generated client, repository helpers
├── workers/
│   ├── yahoo-sync/       Pulls leagues/rosters/transactions/draft results from Yahoo
│   ├── projections/      Recomputes player/category/matchup projections
│   └── notifications/    Delivers push notifications + AI-generated alerts
├── docker/               Local dev compose (Postgres, Redis, Ollama) + self-host compose
└── docs/                 This documentation set
```

Package manager: **pnpm workspaces**. Task orchestration/caching: **Turborepo**. Every workspace
member is plain TypeScript with `strict` mode on (see `tsconfig.base.json`); there is no implicit
`any` anywhere in the shared packages.

## Why this shape

The same player valuation objects are needed by the draft assistant, the waiver engine, the trade
analyzer, the AI assistant, and the mobile PWA. If each surface defines its own version of "what a
player is worth," those definitions drift and recommendations become inconsistent and
unexplainable. Centralizing that logic in `packages/analytics` (computation) and
`packages/domain`/`packages/contracts` (shape) means:

- The draft assistant and the waiver wire read the _same_ valuation function.
- The AI explanation layer explains a number that was computed once, not re-derived per surface.
- A new frontend (native mobile, a CLI, a Discord bot) can be added without touching analytics.

## Clean architecture layering

Both `apps/api` and each entry under `workers/*` follow the same dependency direction, enforced
by folder convention (formal boundary linting can be added once module count justifies it):

```
interface        (HTTP controllers, WebSocket gateways, queue processors, CLI entry points)
   -> application  (use cases / services: orchestrate, no framework types leak in)
      -> domain     (packages/domain: entities, value objects, invariants — zero dependencies)
infrastructure    (Prisma repositories, Yahoo HTTP client, Ollama client, Redis) implements
                  interfaces defined by application/domain, and is injected via Nest DI.
```

Domain code never imports Nest, Prisma, or Angular. This is what lets `packages/domain` and
`packages/analytics` be reused unchanged by `apps/api`, every worker, and (for pure display logic)
`apps/web`.

## Bounded contexts

See [02-domain-model.md](02-domain-model.md) for full detail. At the top level:

1. Identity & User Management
2. Yahoo Fantasy Integration (first of N external provider integrations)
3. NHL Historical Data Platform
4. Player Intelligence System
5. Draft Assistant Engine
6. Keeper League Intelligence
7. Projection Engine
8. Matchup Intelligence Engine
9. Recommendation Engine
10. Real-Time Event System

Each context maps to a NestJS module (`apps/api/src/modules/<context>`) and, where it owns
long-running or scheduled computation, a queue processor in `workers/*`.
