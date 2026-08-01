import type { Job } from 'bullmq';

export interface SyncDraftJobData {
  readonly draftId: string;
}

/**
 * Tight-interval poll of a live Yahoo draft (pick-by-pick), so drafted-player removal and
 * keeper-occupied picks stay current for the Draft Assistant Engine — see
 * docs/09-background-workers.md. Implementation lands in docs/11-roadmap-mvp.md Phase 4.
 */
export async function processSyncDraftJob(job: Job<SyncDraftJobData>): Promise<void> {
  throw new Error(
    `yahoo.sync.draft is not implemented yet (draft ${job.data.draftId}) — see docs/11-roadmap-mvp.md Phase 4`,
  );
}
