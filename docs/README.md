# Freeman Fantasy Hockey — Architecture Documentation

Freeman Fantasy Hockey is a personalized fantasy hockey intelligence platform. It does not
produce generic rankings — it answers one question, continuously, for every manager in every
league: **"What is the best decision this fantasy manager should make right now?"**

This directory is the system's architecture record. It is written before the first fantasy
feature is built, and it is expected to be kept current as the platform grows across seasons.

## Reading order

1. [01-architecture-overview.md](01-architecture-overview.md) — system shape, monorepo layout, layering rules
2. [02-domain-model.md](02-domain-model.md) — bounded contexts, aggregates, entities, value objects
3. [03-database-design.md](03-database-design.md) — PostgreSQL schema, ERD, partitioning/history strategy
4. [04-backend-architecture.md](04-backend-architecture.md) — NestJS module structure, clean architecture layers
5. [05-frontend-architecture.md](05-frontend-architecture.md) — Angular application architecture
6. [06-pwa-architecture.md](06-pwa-architecture.md) — installability, service worker, push notifications
7. [07-ai-architecture.md](07-ai-architecture.md) — AI provider abstraction and the analytics/AI boundary
8. [08-data-ingestion-architecture.md](08-data-ingestion-architecture.md) — Yahoo + NHL data ingestion
9. [09-background-workers.md](09-background-workers.md) — queues, jobs, scheduling
10. [10-self-hosting-deployment.md](10-self-hosting-deployment.md) — Docker/Unraid self-hosting, production deployment
11. [11-roadmap-mvp.md](11-roadmap-mvp.md) — near-term delivery plan
12. [12-roadmap-long-term.md](12-roadmap-long-term.md) — multi-season, multi-provider, scale plan
13. [13-coding-standards.md](13-coding-standards.md) — conventions every contribution must follow

## Non-negotiable principles

These principles were established at project inception and should not be re-litigated casually.
Changing any of them is an architectural decision, not a code review comment.

- **Analytics engines calculate. AI explains.** AI is never the source of a number, a ranking, or
  a probability. See [07-ai-architecture.md](07-ai-architecture.md).
- **Yahoo (and any future provider) is an external system, never the database.** Everything Yahoo
  gives us is imported, normalized, and owned internally. See
  [08-data-ingestion-architecture.md](08-data-ingestion-architecture.md).
- **Every recommendation is personalized and explainable.** Value depends on league scoring,
  roster configuration, team needs, and matchup context — never a single global ranking. See
  [02-domain-model.md](02-domain-model.md) and [07-ai-architecture.md](07-ai-architecture.md).
- **Provider-agnostic by construction.** Yahoo is the first integration, not the only one. Nothing
  outside `apps/api/src/modules/yahoo-integration` should know Yahoo's API shape.
- **Self-hostable.** The platform must run for a single household on a home NAS (e.g. Unraid) with
  the same Docker images used in a managed deployment. See
  [10-self-hosting-deployment.md](10-self-hosting-deployment.md).
