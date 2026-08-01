# MVP Roadmap

This is the near-term delivery plan following the foundation phase. Each phase produces something
demonstrable; none skip ahead of the architecture in this `docs/` set.

## Phase 0 — Foundation (this phase)

Monorepo, shared packages (`domain`, `contracts`, `analytics`, `ai`, `database`), Angular/NestJS
shells, PWA foundation, AI provider abstraction, Docker dev + self-host environments,
architecture documentation. **No fantasy feature UI yet.**

## Phase 1 — Yahoo connection & read-only league import

- Yahoo OAuth flow end-to-end (`modules/yahoo-integration`, `workers/yahoo-sync`).
- Import leagues, settings, scoring categories, teams, managers, rosters, standings.
- Read-only web UI: view your synced league(s), roster, and standings.
- Establishes the anti-corruption mapping layer that every later phase depends on.

## Phase 2 — NHL historical data platform (v1)

- `NhlDataSource` adapter interface + one working implementation.
- Backfill of recent season(s), daily incremental ingestion.
- `SkaterSeasonStats`/`GoalieSeasonStats` aggregation.
- No projections yet — this phase is purely "get real, correct data flowing and stored."

## Phase 3 — Player Intelligence & Projection Engine (v1)

- `packages/analytics` valuation model v1: league-scoring-aware player value from historical +
  recent-trend data.
- `Projection` generation for rest-of-season and weekly horizons, with confidence scores.
- Read-only UI: player pages showing valuation and projection, scoped to the user's own league
  settings.

## Phase 4 — Draft Assistant Engine

- Yahoo live draft sync, pick tracking, drafted-player removal.
- Keeper integration (keepers pre-fill draft board / occupy picks correctly).
- Live recommendation: next-best-pick given roster construction, category needs, scarcity,
  remaining pool.
- This is the first phase where `Recommendation` entities are created and shown to users.

## Phase 5 — Matchup Intelligence & Waiver/Recommendation Engine

- `MatchupAnalysis`: category win probability, opponent weakness detection.
- Waiver/streaming/sit-start recommendations.
- Trade evaluation (both sides).

## Phase 6 — AI Explanations & Notifications

- `AIProvider`/`OllamaProvider` wired into recommendation, projection, and keeper flows.
- Web Push notifications live for all alert types defined in
  [06-pwa-architecture.md](06-pwa-architecture.md): injuries, line changes,
  promotions/demotions, waiver recommendations, goalie confirmations, draft reminders, matchup
  alerts, AI-generated insights.
- Notification preferences UI.

## Phase 7 — PWA polish & installability

- Manifest/icon/theming finalized, install-prompt UX, offline resilience verified across target
  browsers, Lighthouse PWA audit passing.

## Explicitly deferred past MVP

- Keeper cost negotiation UIs beyond core valuation (Phase 6+ refinement).
- A second fantasy provider (ESPN/Fantrax) — see [12-roadmap-long-term.md](12-roadmap-long-term.md).
- `CloudAIProvider` implementation — interface exists from Phase 0, implementation waits until a
  real deployment needs it.
- Unraid Community Applications template packaging.
