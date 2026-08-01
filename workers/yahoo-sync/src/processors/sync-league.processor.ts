import type { Job } from 'bullmq';

export interface SyncLeagueJobData {
  readonly leagueId: string;
}

/**
 * Polls Yahoo for roster/transaction/matchup/standings changes for one league and emits
 * DomainEvents for anything that changed — the anti-corruption mapping described in
 * docs/08-data-ingestion-architecture.md ("Pipeline 1 — Yahoo Fantasy Integration"). Requires
 * modules/yahoo-integration's OAuth flow to exist first; implementation lands in
 * docs/11-roadmap-mvp.md Phase 1.
 */
export async function processSyncLeagueJob(job: Job<SyncLeagueJobData>): Promise<void> {
  throw new Error(
    `yahoo.sync.league is not implemented yet (league ${job.data.leagueId}) — see docs/11-roadmap-mvp.md Phase 1`,
  );
}
