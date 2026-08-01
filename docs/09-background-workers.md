# Background Worker Architecture

Every worker in `workers/*` is a standalone Node/TypeScript process — deployable, scalable, and
restartable independently of `apps/api`. All workers consume **BullMQ** queues backed by the same
Redis instance the API uses for caching, and all share `packages/domain`, `packages/contracts`,
`packages/database`, and (where relevant) `packages/analytics`/`packages/ai` — no logic is
duplicated between a worker and the API module that reads its output.

## Workers

| Worker                  | Owns                                                                                                                                  | Key queues                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `workers/yahoo-sync`    | OAuth-token-aware polling of Yahoo (leagues, rosters, transactions, matchups, standings, draft, keepers)                              | `yahoo.sync.league`, `yahoo.sync.draft` (tight interval during live drafts) |
| `workers/projections`   | NHL data ingestion, season aggregation, and the Projection Engine's recompute cycle (player/category/weekly/draft/keeper projections) | `nhl.ingest.backfill`, `nhl.ingest.daily`, `projections.recompute`          |
| `workers/notifications` | Notification delivery (Web Push), AI explanation generation, matchup/recommendation summaries                                         | `notifications.dispatch`, `ai.explain`                                      |

This is the phase-1 worker set matching the phase-1 deliverable list. Draft recommendation
computation and general recommendation computation currently run as queue consumers registered by
`apps/api`'s `modules/draft` and `modules/recommendations` (co-located with the request path that
needs low-latency access to live draft state) rather than as separate processes — see
[12-roadmap-long-term.md](12-roadmap-long-term.md) for splitting them out (`draft-recommendations`,
`recommendations`) once load justifies dedicated processes. The queue names below are stable
regardless of which process currently consumes them, so that split is a deployment change, not a
contract change.

| Logical responsibility                                | Queue                     | Current consumer                               |
| ----------------------------------------------------- | ------------------------- | ---------------------------------------------- |
| Draft pick recommendation                             | `draft.recommend`         | `apps/api` (co-located for live-draft latency) |
| Waiver / streaming / sit-start / trade recommendation | `recommendations.compute` | `apps/api`                                     |

## Event-driven triggering

```mermaid
flowchart LR
    YSYNC[yahoo-sync detects change] -->|DomainEvent| BUS[(Redis pub/sub)]
    NHL[projections: NHL ingestion detects injury/lineup news] -->|DomainEvent| BUS
    BUS --> RECALC[recommendations.compute enqueued]
    BUS --> GATEWAY[apps/api WebSocket gateway: push to connected clients]
    RECALC --> NOTIFQ[notifications.dispatch enqueued]
    NOTIFQ --> EXPLAIN[ai.explain enqueued]
    EXPLAIN --> PUSH[Web Push delivered]
```

A single detected change (e.g. a `LineChanged` event) can fan out to: an immediate WebSocket
push to any client with that league open, a recommendation recompute if the change affects a
rostered player, and — once the recommendation exists — a notification job that generates an AI
explanation before delivering the push. Each stage is its own queue so a slow AI provider never
delays the WebSocket push, and a burst of NHL news never delays Yahoo sync.

## Scheduling

Recurring jobs (season backfill trigger, nightly NHL incremental ingestion, nightly projection
recompute, periodic Yahoo poll, draft-reminder sweep) are registered as BullMQ **repeatable jobs**
defined in code alongside the worker that runs them — not as external cron/Kubernetes CronJobs —
so the schedule is version-controlled with the logic it triggers and works identically in a
self-hosted single-container deployment (see
[10-self-hosting-deployment.md](10-self-hosting-deployment.md)) and a scaled-out one.

## Reliability

- Every queue has a bounded retry policy with exponential backoff; jobs that exhaust retries move
  to a dead-letter queue and are recorded in `JobRun` (see
  [03-database-design.md](03-database-design.md)) rather than silently vanishing.
- Jobs are small and idempotent by construction (upsert-based, keyed on external/domain IDs), so a
  retried or duplicated job is always safe to re-run.
- Each worker exposes a minimal health endpoint (queue connectivity + last-successful-job
  timestamp) for container healthchecks — see
  [10-self-hosting-deployment.md](10-self-hosting-deployment.md).

## Scaling model

Each worker scales horizontally and independently by running additional container replicas
consuming the same named queues — BullMQ handles distribution across consumers. At the 100k-user
scale target (see [12-roadmap-long-term.md](12-roadmap-long-term.md)), `notifications` and
`projections` are expected to need the most replicas (delivery fan-out and nightly recompute
volume, respectively); `yahoo-sync` is expected to scale by _concurrency setting_ more than replica
count, since it is bound by per-user Yahoo API rate limits rather than CPU.
