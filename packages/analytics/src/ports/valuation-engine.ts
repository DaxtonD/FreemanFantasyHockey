import type { Player, PlayerValuation, League } from '@freeman/domain';

/**
 * Powers draft rankings, waiver recommendations, trade values, start/sit decisions, and keeper
 * values from a single, consistent notion of "what a player is worth" — see
 * docs/02-domain-model.md (Player Intelligence System). Implemented in a later phase (see
 * docs/11-roadmap-mvp.md, Phase 3); this is the port every consumer depends on so that work can
 * land without call sites changing.
 */
export interface ValuationEngine {
  /** Value of a single player, scoped to one league's scoring/roster configuration. */
  valuate(player: Player, league: League): Promise<PlayerValuation>;

  /** Batch form — implementations should avoid recomputing shared league context per player. */
  valuateMany(players: readonly Player[], league: League): Promise<readonly PlayerValuation[]>;
}
