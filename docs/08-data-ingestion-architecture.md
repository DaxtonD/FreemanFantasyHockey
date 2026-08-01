# Data Ingestion Architecture

Two independent ingestion pipelines feed the platform. They are architecturally separate because
they have different owners, cadences, and failure modes — Yahoo data is _per-user, per-league_ and
requires OAuth; NHL data is _global_ and requires none.

## Pipeline 1 — Yahoo Fantasy Integration (`workers/yahoo-sync`)

```
Yahoo Fantasy API
   -> YahooApiClient (infrastructure/, token-bucket rate limited, OAuth token refresh)
      -> raw response (Yahoo XML/JSON shape, never leaves this boundary)
         -> Mapper (Yahoo shape -> packages/domain entities)   <-- anti-corruption layer
            -> Repository (Prisma) upsert, keyed on external id
               -> DomainEvent emitted for anything that changed since last sync
```

- **Auth**: OAuth2 authorization-code flow, refresh tokens stored encrypted, refreshed
  proactively before expiry by the sync worker.
- **What's imported**: leagues, league settings/scoring categories, teams, managers, rosters,
  transactions, matchups, standings, draft results, and keeper designations (which players are
  kept, by which manager, at what cost where the league defines one).
- **Sync cadence**: a lightweight poll (roster/transactions/matchups) on a short interval during
  the season, plus **webhook-equivalent fast paths are not available from Yahoo**, so freshness is
  poll-driven — the interval is tightened during live-scoring windows (game days) and relaxed
  off-season. Draft-day sync runs on a much tighter interval (see
  [09-background-workers.md](09-background-workers.md)) since pick-by-pick latency matters.
- **Idempotency**: every mapper upserts on `(provider, externalId)`, never on internal sequential
  IDs, so a re-run after a partial failure is always safe.
- **Change detection**: the mapper diffs incoming data against current state and only emits
  `DomainEvent`s (roster change, transaction occurred, keeper set) for actual deltas — this is what
  drives real-time notifications without re-notifying on every poll.
- **Never a system of record**: nothing downstream ever calls Yahoo directly. If Yahoo is down,
  the platform serves last-known-good internal data.

## Pipeline 2 — NHL Historical Data Platform (`workers/projections` ingestion stage)

Built to be source-agnostic from day one, because public NHL data sources have historically
changed shape/availability, and a proprietary fantasy dataset is a stated long-term asset of this
platform:

```
Source adapter (NhlApiSource | PublicDatasetSource | ScraperSource — one interface, swappable)
   -> raw payload
      -> Normalizer (source shape -> packages/domain: NhlTeam, NhlPlayer, Game, *GameLog)
         -> Validator (structural + sanity-range checks; reject rather than silently store bad data)
            -> Repository upsert, keyed on (season, externalId)
               -> Aggregator recomputes SkaterSeasonStats/GoalieSeasonStats for affected player+season
```

- **Source adapter interface** (`NhlDataSource`) mirrors the AI provider pattern: nothing above the
  adapter boundary knows which concrete source produced the data. This is what lets a scraper be
  swapped for an official API, or a second source used for cross-validation, without touching
  normalization, storage, or anything downstream.
- **Backfill vs. incremental**: a full-season backfill job (run once per historical season) and a
  daily incremental job (yesterday's completed games) are the same code path with a different date
  range — there is exactly one ingestion pipeline, not a separate "historical importer" script.
- **Versioning**: every ingested row carries `season` and `ingestedAt`; corrections (e.g. an
  official scoring change) are applied as upserts, not deletes, so a projection computed before a
  correction remains explainable after one.
- **Schedule data** (per-team upcoming games, back-to-backs, bye weeks in bye-week formats) is
  ingested as its own lightweight stream since it drives games-remaining and schedule-advantage
  logic independent of completed-game stats.

## Shared ingestion concerns

- Both pipelines report progress/failures to `JobRun` (see
  [03-database-design.md](03-database-design.md)) so a stalled or failing sync is observable
  without reading worker logs.
- Both pipelines are designed to run against Redis-backed BullMQ queues with per-source
  concurrency limits, so a slow or rate-limited external source never starves the other pipeline
  (Yahoo sync and NHL ingestion never share a queue).
- Neither pipeline writes directly to a table another bounded context owns — e.g. NHL ingestion
  writes `SkaterGameLog`/`GoalieGameLog`/season aggregates, and it is the **Projection Engine**
  (not the ingestion pipeline itself) that reads those to produce `Projection` rows. Ingestion
  produces facts; analytics produces conclusions.
