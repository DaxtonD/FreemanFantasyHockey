import type { Player, Projection, ProjectionHorizon } from '@freeman/domain';

/**
 * Produces player projections from historical data, recent trends, deployment, opponent
 * strength, schedule, and injuries — see docs/02-domain-model.md (Projection Engine). Every
 * projection carries a confidence score and explanation data; AI never generates these numbers,
 * it only narrates them (docs/07-ai-architecture.md).
 */
export interface ProjectionEngine {
  project(player: Player, horizon: ProjectionHorizon, season: string): Promise<Projection>;
}
