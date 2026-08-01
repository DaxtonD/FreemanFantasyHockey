# Database Design

Database: **PostgreSQL**. ORM: **Prisma** (`packages/database`). Prisma was chosen over TypeORM
for schema-first migrations that are easy to diff in code review, and a generated client that
gives every consumer (API, workers) identical, strongly-typed access without runtime decorators.

## Design rules

1. **Yahoo (or any provider) is never the schema.** Every table is provider-agnostic. Provider
   linkage is confined to nullable `external*Id`/`provider` columns used only for sync
   reconciliation, never as primary keys.
2. **Raw stats are provider- and league-agnostic; fantasy value is not stored per league in
   Postgres.** A player's projected stat line is computed and stored once. Turning that stat line
   into "how many fantasy points is this worth in _this_ league" is cheap, league-scoped math done
   by `packages/analytics` and cached in **Redis**, not persisted as `players × leagues` rows in
   Postgres — that product grows without bound as leagues are added. The one exception is
   `Recommendation` and `MatchupAnalysis`, which snapshot the derived numbers that produced a
   specific decision, because audit history and model-calibration tracking require it.
3. **Skaters and goalies are modeled as distinct tables**, not one polymorphic stats blob. Their
   stat shapes barely overlap (TOI and games are the only ones in common) and strong typing was a
   stated non-negotiable — a `saves` column that's always null on a skater row is worse than two
   tables.
4. **Roster membership is temporal.** `RosterEntry` rows carry `start`/`end` so "who owned this
   player during week 7" is answerable without a separate audit log.

## Entity-relationship overview

```mermaid
erDiagram
    User ||--o| YahooAccount : links
    User ||--o{ NotificationPreference : configures
    User ||--o{ PushSubscription : registers
    User ||--o{ Manager : "is (per league)"

    League ||--o{ LeagueScoringCategory : defines
    League ||--o{ RosterSlotRule : defines
    League ||--o{ Team : contains
    League ||--o| Draft : has
    League ||--o{ KeeperSelection : has
    League ||--o{ Matchup : schedules

    Team ||--|| Manager : "owned by"
    Team ||--o{ RosterEntry : holds
    Team ||--o{ Matchup : plays

    Player ||--|| NhlPlayer : represents
    Player ||--o{ RosterEntry : "occupies (via)"
    Player ||--o{ SkaterGameLog : logs
    Player ||--o{ GoalieGameLog : logs
    Player ||--o{ SkaterSeasonStats : aggregates
    Player ||--o{ GoalieSeasonStats : aggregates
    Player ||--o{ Projection : receives
    Player ||--o{ DraftPick : "selected as"
    Player ||--o{ KeeperSelection : "kept as"

    NhlTeam ||--o{ NhlPlayer : rosters
    NhlTeam ||--o{ Game : "plays (home/away)"
    Game ||--o{ SkaterGameLog : produces
    Game ||--o{ GoalieGameLog : produces

    Draft ||--o{ DraftPick : contains

    Matchup ||--o| MatchupAnalysis : "analyzed by"

    Recommendation }o--|| User : "for"
    Recommendation }o--o| Team : "concerns"
    AiExplanation }o--o| Recommendation : explains

    NotificationRecord }o--|| User : "sent to"
```

## Core tables (by bounded context)

| Context                   | Tables                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Identity                  | `User`, `NotificationPreference`, `AiSettings`, `PushSubscription`                                         |
| Yahoo Integration         | `YahooAccount`, `YahooLeagueLink`, `YahooSyncCursor`                                                       |
| NHL Historical Data       | `NhlTeam`, `NhlPlayer`, `Game`, `SkaterGameLog`, `GoalieGameLog`, `SkaterSeasonStats`, `GoalieSeasonStats` |
| Fantasy League Core       | `League`, `LeagueScoringCategory`, `RosterSlotRule`, `Team`, `Manager`, `RosterEntry`, `Transaction`       |
| Player Intelligence       | `Player`                                                                                                   |
| Draft Assistant           | `Draft`, `DraftPick`                                                                                       |
| Keeper Intelligence       | `KeeperRule`, `KeeperSelection`                                                                            |
| Projection Engine         | `Projection` (raw, league-agnostic stat-line projection + confidence + explanation data)                   |
| Matchup Intelligence      | `Matchup`, `MatchupAnalysis`                                                                               |
| Recommendation Engine     | `Recommendation`                                                                                           |
| AI                        | `AiExplanation`                                                                                            |
| Real-Time / Notifications | `DomainEventLog`, `NotificationRecord`                                                                     |
| Operations                | `JobRun` (worker execution history, for observability across years of operation)                           |

The authoritative, field-level definition lives in
[`packages/database/prisma/schema.prisma`](../packages/database/prisma/schema.prisma) — this
document explains _why_ the shape is what it is; the schema file is the source of truth for
_what_ the columns are.

## Historical data strategy

- NHL data is stored per-season from day one (`season` is a required column on every stats table,
  formatted `"20252026"` to match NHL API convention) so multi-season trend queries never require
  a migration.
- Season stats tables are aggregates maintained by the `projections` worker on ingestion, not
  computed on read — draft-day and in-season UIs need low-latency access to multi-year trends.
- Once a season's tables grow large enough to matter (see
  [12-roadmap-long-term.md](12-roadmap-long-term.md)), `SkaterGameLog`/`GoalieGameLog` are
  candidates for native Postgres partitioning by `season`; the schema's explicit `season` column
  on every row is what makes that migration additive rather than a rewrite.

## Cache vs. system-of-record boundary

| Data                                                                     | Lives in                 | Why                                                                           |
| ------------------------------------------------------------------------ | ------------------------ | ----------------------------------------------------------------------------- |
| Imported Yahoo/NHL entities, rosters, keepers, drafts                    | Postgres                 | System of record, must survive restarts, queried relationally                 |
| Per-league player valuations, draft-board rankings                       | Redis                    | Derived, cheap to recompute, explodes combinatorially if persisted per league |
| Yahoo API response cache (rate-limit friendly)                           | Redis                    | Short TTL, provider-shaped, must never be queried directly by app code        |
| Job queues, real-time event fan-out                                      | Redis (BullMQ + pub/sub) | Ephemeral by nature                                                           |
| A recommendation actually shown to a user, and the data that produced it | Postgres                 | Needs to be auditable after the underlying valuation has since changed        |

## Multi-tenancy

Every league-scoped table carries `leagueId`. There is no schema-level tenant isolation (single
Postgres schema, row-level `leagueId` scoping) because a single user's own leagues are the unit of
access, not a hard multi-tenant SaaS boundary — this can be revisited if/when Freeman Fantasy Hockey
is offered as a hosted multi-organization product rather than a self-hosted or single-account
service (see [10-self-hosting-deployment.md](10-self-hosting-deployment.md)).
