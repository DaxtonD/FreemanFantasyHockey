import type { Job } from 'bullmq';

export interface RecomputeProjectionsJobData {
  readonly playerId: string;
  readonly season: string;
}

/**
 * Runs packages/analytics's ProjectionEngine for a player and persists the result — see
 * docs/02-domain-model.md (Projection Engine). Requires a ProjectionEngine implementation;
 * lands in docs/11-roadmap-mvp.md Phase 3.
 */
export async function processRecomputeProjectionsJob(
  job: Job<RecomputeProjectionsJobData>,
): Promise<void> {
  throw new Error(
    `Projection recompute is not implemented yet (player ${job.data.playerId}, season ${job.data.season}) — see docs/11-roadmap-mvp.md Phase 3`,
  );
}
