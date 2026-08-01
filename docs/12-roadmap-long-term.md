# Long-Term Roadmap

Beyond the MVP roadmap, assuming the platform succeeds and needs to scale across seasons, users,
and providers.

## Multi-provider expansion

Yahoo is the first of N. Adding **ESPN Fantasy Hockey** or **Fantrax** should touch only:

1. A new `modules/<provider>-integration` (API/OAuth client + anti-corruption mapper) and matching
   `workers/<provider>-sync`.
2. No changes to `packages/domain`, `packages/analytics`, `packages/ai`, or any UI feature — this
   is the entire point of never letting a provider's shape leak past its integration boundary
   (see [02-domain-model.md](02-domain-model.md), [08-data-ingestion-architecture.md](08-data-ingestion-architecture.md)).
3. A `League.provider` discriminator and provider-agnostic `LeagueScoringSettings`/
   `RosterConfiguration` value objects already support multiple providers per user from Phase 0.

## Scaling to ~100,000 users

- **Database**: read replicas for analytics/history-heavy read paths (player pages, historical
  trend queries) separate from the primary write path (Yahoo sync, transactions). Partition
  `SkaterGameLog`/`GoalieGameLog` by `season` (see [03-database-design.md](03-database-design.md)).
- **Caching**: Redis remains the per-league valuation/draft-board cache; at this scale, cache
  keys are namespaced per league+scoring-settings hash so a scoring-settings change invalidates
  precisely, not globally.
- **Workers**: horizontal replica scaling per queue (see
  [09-background-workers.md](09-background-workers.md)); `yahoo-sync` concurrency is tuned against
  Yahoo's actual rate limits rather than scaled by replica count.
- **Recommendation/draft compute**: split out of `apps/api` into dedicated worker processes (flagged
  as a deferred split in [09-background-workers.md](09-background-workers.md)) once live-draft
  concurrent-session count makes co-location with the API process a bottleneck.
- **AI**: at scale, self-hosted Ollama may need a dedicated GPU pool with request queuing/batching
  in front of it; the `AIProvider` abstraction means this is an infrastructure change behind
  `OllamaProvider`, not an application change.

## Advanced analytics

- Move `packages/analytics` from rule-based/statistical models toward ML-backed projections
  (e.g. learned deployment-impact weighting) as historical proprietary data accumulates across
  seasons — the multi-season, versioned `Projection` schema (see
  [03-database-design.md](03-database-design.md)) exists specifically to make model-accuracy
  backtesting possible once there's enough history.
- `MatchupAnalysis` calibration tracking (did an 8.7% win-probability prediction actually hold up
  across hundreds of matchups) becomes a real feedback loop once several seasons of
  `MatchupAnalysis` history exist.

## Mobile

No native app in the MVP roadmap — the PWA is the mobile experience. If a native wrapper is later
justified (deeper OS integration, app-store distribution), it should be a thin shell around the
same PWA and `@freeman/contracts`-typed API, not a parallel client implementation.

## Explicitly out of scope for now

Anything not named above (e.g. league-vs-league social features, betting/DFS integration) is out
of scope until it's an explicit product decision — this roadmap intentionally does not speculate
beyond what the project vision already states.
