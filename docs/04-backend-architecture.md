# Backend Architecture (`apps/api`)

NestJS, REST + WebSocket, TypeScript strict. One NestJS module per bounded context from
[02-domain-model.md](02-domain-model.md).

## Module layout

```
apps/api/src/
├── main.ts                     bootstrap, global pipes/filters, WS adapter
├── app.module.ts                 root module, config wiring
├── config/                       typed configuration (env validation via zod)
├── common/                       cross-cutting: filters, interceptors, guards, decorators
├── infrastructure/
│   ├── prisma/                   PrismaService (wraps @freeman/database)
│   ├── redis/                    RedisService (cache + BullMQ connection factory)
│   └── queues/                   BullMQ queue registration shared across modules
└── modules/
    ├── identity/                 users, auth (JWT session + Yahoo OAuth), preferences
    ├── yahoo-integration/        OAuth flow, Yahoo HTTP client, import/sync orchestration
    ├── nhl-data/                 NHL ingestion trigger + read APIs over historical data
    ├── players/                  Player Intelligence: valuation read API
    ├── draft/                    Draft Assistant Engine
    ├── keepers/                  Keeper League Intelligence
    ├── projections/              Projection Engine read API (compute lives in packages/analytics)
    ├── matchups/                 Matchup Intelligence Engine
    ├── recommendations/          Recommendation Engine
    ├── events/                   Real-Time Event System: WebSocket gateway + domain event bus
    ├── notifications/            Push subscription management, notification history
    └── ai/                       AI explanation endpoints (delegates to packages/ai)
```

Each module internally follows the same layering as
[01-architecture-overview.md](01-architecture-overview.md):

```
modules/<context>/
├── <context>.module.ts
├── interface/        controllers, gateways, DTO <-> domain mapping (uses @freeman/contracts)
├── application/       use-case services — orchestration only, injected via interfaces
└── infrastructure/    Prisma repositories, external clients — implements application's ports
```

`application/` services depend on repository **interfaces**, not Prisma directly. Nest's DI
container binds the interface to the `infrastructure/` implementation. This is what makes it
possible to unit-test `application/` services with an in-memory fake and swap persistence later
without touching business logic.

## Cross-cutting concerns

- **Configuration**: a single `ConfigModule` validates `.env` against a zod schema at boot and
  fails fast on a missing/malformed variable — no `process.env.X!` scattered through the codebase.
- **Auth**: session auth for the web app (HttpOnly cookie + JWT), plus the Yahoo OAuth2 flow
  (authorization code + refresh) handled entirely inside `modules/yahoo-integration`. No other
  module ever sees a Yahoo token.
- **Validation**: every controller boundary validates against a `packages/contracts` zod schema
  via a global `ZodValidationPipe`. The same schema is imported by `apps/web` for form validation,
  so validation rules are defined exactly once.
- **Error handling**: a global exception filter maps domain errors to typed HTTP problem responses
  (RFC 7807 shape); domain/application code throws typed errors (`PlayerNotFoundError`,
  `LeagueAccessDeniedError`), never raw `HttpException` from deep in a service.
- **Logging**: structured JSON logging (`pino`), correlation ID per request, propagated onto any
  queue job the request enqueues so a recommendation's full lifecycle is traceable across the API
  and the worker that computed it.
- **Rate limiting / Yahoo quota protection**: Yahoo API calls are only ever made from
  `yahoo-integration`'s infrastructure client, which enforces its own token-bucket limiter backed
  by Redis — protecting the user's Yahoo API quota regardless of how many internal callers ask for
  a sync.

## Real-time (`modules/events`)

A WebSocket gateway (Socket.IO adapter) authenticated with the same session as REST, scoped to a
user's active leagues. Internally, domain events (`PlayerInjured`, `LineChanged`,
`GoalieConfirmed`, `RosterTransactionOccurred`, ...) are published to a Redis pub/sub channel by
whichever worker detected them; the gateway subscribes and fans out to connected clients, and also
enqueues recommendation-recalculation and notification jobs. See
[09-background-workers.md](09-background-workers.md).

## API style

REST, versioned via URL prefix (`/api/v1/...`) from day one — the platform is expected to run for
years and evolve its contracts. Every response body is generated from a `packages/contracts` type,
so the Angular client and the API can never silently drift out of sync (both import the same
package).

## Why NestJS

Nest's module system maps directly onto bounded contexts, its DI container is what makes the
ports/adapters split above practical without hand-rolled wiring, and it has first-class support for
both REST and WebSocket gateways in one process — appropriate for a backend that is a modular
monolith today but can be split into separately-deployable services later (each `modules/*` folder
is already structured to become its own microservice with no internal refactor, only a deployment
change) once — and if — real scale requires it.
