# Domain Model

Types described here live in `packages/domain` (entities + value objects) and
`packages/contracts` (wire-shape DTOs derived from them). This document is the source of truth
for naming — code should match it, not the other way around.

## Bounded contexts and their aggregates

### 1. Identity & User Management

- **User** (aggregate root): account, auth identities, preferences, notification settings, AI settings.
- **NotificationPreference**: per-user, per-alert-type channel + threshold configuration.
- **AiSettings**: preferred tone/verbosity, provider override (if the user later hosts their own Ollama).

### 2. Yahoo Fantasy Integration

- **YahooAccount** (aggregate root): OAuth tokens + Yahoo GUID, owned by a `User`.
- **YahooLeagueLink**: maps a Yahoo `league_key` to an internal `League`. This is the
  anti-corruption boundary — nothing outside this context reads raw Yahoo JSON.
- Import surface: leagues, league settings, scoring categories, teams, managers, rosters,
  transactions, matchups, standings, draft results, keepers.
- **Rule**: Yahoo is a data _source_, imported into internal aggregates below. No internal entity
  is ever a thin wrapper over a Yahoo response shape — see
  [08-data-ingestion-architecture.md](08-data-ingestion-architecture.md).

### 3. NHL Historical Data Platform

- **NhlTeam**, **NhlPlayer** (canonical, provider-independent identity for a real player).
- **Game**: final/scheduled game with home/away teams, score, date.
- **PlayerGameLog**: one player's stat line for one game (skater or goalie shape).
- **PlayerSeasonStats**: aggregated per season, per team-stint.
- **Schedule**: forward-looking game dates per NHL team, used for games-remaining and
  back-to-back detection.

### 4. Player Intelligence System

- **Player** (aggregate root, internal identity — distinct from `NhlPlayer` so fantasy-specific
  attributes don't pollute the raw stats platform): links to `NhlPlayer`, current team, position
  eligibility, deployment (line, power-play unit, TOI trend), injury status.
- **PlayerValuation**: the output of `packages/analytics` for a `(Player, League)` pair —
  never computed ad hoc, always attributable to a specific scoring/roster configuration.

### 5. Draft Assistant Engine

- **Draft** (aggregate root): linked to a `League`, has `DraftPick[]`, tracks live availability.
- **DraftPick**: pick number, manager, player (nullable until made), timestamp, source (Yahoo sync
  vs. manual mock draft).
- **DraftBoard**: ephemeral, per-manager, ranked-and-filtered view over `PlayerValuation` +
  remaining category needs. Not persisted beyond the draft session (recomputed live).

### 6. Keeper League Intelligence

- **KeeperRule**: league-level configuration (max keepers, cost formula, contract-year rules).
- **KeeperSelection**: which manager keeps which player, at what cost, for a given season.
- **KeeperValuation**: forward-looking value of keeping vs. drafting fresh, produced by
  `packages/analytics`, explained by `packages/ai`.

### 7. Projection Engine

- **Projection** (aggregate root): a versioned, timestamped prediction for a `Player` over a
  horizon (`REST_OF_SEASON`, `WEEK`, `NEXT_GAME`, `DRAFT_YEAR`), scoped to a `League`'s scoring
  settings. Always carries a `confidenceScore` and structured `explanationData`.
- **CategoryProjection**: per-scoring-category breakdown of a `Projection`.

### 8. Matchup Intelligence Engine

- **Matchup**: two `Team`s, a scoring period, imported from Yahoo, enriched internally.
- **MatchupAnalysis**: category-by-category win probability, opponent weakness detection,
  schedule-advantage delta. Derived, recomputed on relevant events, not user-editable.

### 9. Recommendation Engine

- **Recommendation** (aggregate root): a single actionable suggestion (draft pick, waiver claim,
  streamer swap, sit/start, trade). Always stores: the recommendation itself, the supporting data
  snapshot, a confidence score, expected impact, and a timestamp. See
  `packages/contracts` `RecommendationDto` for the exact wire shape.
- **TradeProposal** / **TradeEvaluation**: two-sided recommendation, evaluated from both managers'
  perspectives independently.

### 10. Real-Time Event System

- **DomainEvent** (base type): `PlayerInjured`, `LineChanged`, `GoalieConfirmed`,
  `RosterTransactionOccurred`, `WaiverClaimProcessed`, etc. Events are the trigger for
  recommendation recalculation, push notifications, and AI explanation generation — see
  [09-background-workers.md](09-background-workers.md).
- **NotificationRecord**: delivered (or attempted) notification, for history/read-state and for
  not re-sending the same alert.

## Cross-cutting value objects

Defined once in `packages/domain`, reused everywhere so "what a stat category is" never drifts:

- `LeagueScoringSettings` — category list + point values or head-to-head category configuration.
- `RosterConfiguration` — slot counts per position, IR slots, bench size.
- `StatLine` — a typed bag of skater/goalie counting stats, always paired with the scoring
  settings needed to score it (a `StatLine` is meaningless without knowing how it's scored).
- `PositionEligibility` — the set of positions a player may be started at, in a given league.
- `ConfidenceScore` — a bounded `[0,1]` value with a required `basis` (sample size, model, or
  rule-based).

## Why `Player` and `NhlPlayer` are separate

`NhlPlayer` is provider-agnostic historical/statistical identity — it must stay stable even if
Yahoo changes its player IDs or a second fantasy provider (ESPN, Fantrax) uses different IDs
entirely. `Player` is the fantasy-context view (eligibility, deployment, ownership) that references
`NhlPlayer`. This indirection is what lets a second fantasy platform be added without a data
migration on the historical stats platform.
