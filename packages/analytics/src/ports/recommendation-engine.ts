import type { League, Recommendation, RecommendationType, Team } from '@freeman/domain';

export interface RecommendationContext {
  readonly league: League;
  readonly team: Team;
  readonly userId: string;
}

/**
 * Produces waiver, streaming, sit/start, and trade recommendations — see
 * docs/02-domain-model.md (Recommendation Engine). Every recommendation returned must be
 * complete per the Recommendation entity contract (supporting data, confidence, expected impact,
 * timestamp) — see docs/13-coding-standards.md.
 */
export interface RecommendationEngine {
  recommend(
    type: RecommendationType,
    context: RecommendationContext,
  ): Promise<readonly Recommendation[]>;
}
