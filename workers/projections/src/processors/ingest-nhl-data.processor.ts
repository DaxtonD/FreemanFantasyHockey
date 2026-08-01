import type { Job } from 'bullmq';

export interface IngestNhlDataJobData {
  readonly season: string;
  readonly fromDate: string;
  readonly toDate: string;
}

/**
 * Backfill and daily-incremental NHL ingestion share this one code path with a different date
 * range — see docs/08-data-ingestion-architecture.md ("Pipeline 2 — NHL Historical Data
 * Platform"). Requires a chosen NhlDataSource adapter implementation; lands in
 * docs/11-roadmap-mvp.md Phase 2.
 */
export async function processIngestNhlDataJob(job: Job<IngestNhlDataJobData>): Promise<void> {
  throw new Error(
    `NHL ingestion is not implemented yet (season ${job.data.season}, ${job.data.fromDate}..${job.data.toDate}) — see docs/11-roadmap-mvp.md Phase 2`,
  );
}
