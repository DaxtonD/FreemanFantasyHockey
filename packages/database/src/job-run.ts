import type { PrismaClient } from '../generated/client/index.js';

export interface TrackedJobContext {
  readonly workerName: string;
  readonly queueName: string;
  readonly jobId: string;
}

/**
 * Wraps a queue job's handler with JobRun bookkeeping so a stalled or failing worker is
 * observable from the database without reading process logs — see
 * docs/09-background-workers.md ("Reliability"). Used by every processor in workers/*.
 */
export async function runTrackedJob<T>(
  prisma: PrismaClient,
  context: TrackedJobContext,
  fn: () => Promise<T>,
): Promise<T> {
  const jobRun = await prisma.jobRun.create({
    data: {
      workerName: context.workerName,
      queueName: context.queueName,
      jobId: context.jobId,
    },
  });

  try {
    const result = await fn();
    await prisma.jobRun.update({
      where: { id: jobRun.id },
      data: { status: 'SUCCEEDED', finishedAt: new Date() },
    });
    return result;
  } catch (error) {
    await prisma.jobRun.update({
      where: { id: jobRun.id },
      data: {
        status: 'FAILED',
        finishedAt: new Date(),
        error: error instanceof Error ? error.message : String(error),
      },
    });
    throw error;
  }
}
