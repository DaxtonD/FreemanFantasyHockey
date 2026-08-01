import type { Draft, Player, Team } from '@freeman/domain';

export interface DraftPickSuggestion {
  readonly player: Player;
  readonly rank: number;
  /** Machine-readable reasons (e.g. 'CATEGORY_NEED:BLK', 'POSITION_SCARCITY:D') the AI layer
   *  turns into natural language — see docs/07-ai-architecture.md. */
  readonly reasonCodes: readonly string[];
}

/**
 * Recommends the next pick given current roster construction, position scarcity, remaining
 * pool, league scoring, category needs, and expected future value — see
 * docs/02-domain-model.md (Draft Assistant Engine).
 */
export interface DraftRecommendationEngine {
  suggestNextPick(
    draft: Draft,
    team: Team,
    availablePlayers: readonly Player[],
  ): Promise<readonly DraftPickSuggestion[]>;
}
