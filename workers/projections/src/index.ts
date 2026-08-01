import { Worker } from 'bullmq';
import { createPrismaClient, runTrackedJob } from '@freeman/database';
import { envSchema } from './env.js';
import { startHeartbeat } from './heartbeat.js';
import { createBullMqConnection } from './redis-connection.js';
import {
  NHL_INGEST_BACKFILL_QUEUE,
  NHL_INGEST_DAILY_QUEUE,
  PROJECTIONS_RECOMPUTE_QUEUE,
} from './queues.js';
import { processIngestNhlDataJob } from './processors/ingest-nhl-data.processor.js';
import { processRecomputeProjectionsJob } from './processors/recompute-projections.processor.js';

const WORKER_NAME = 'projections';

const env = envSchema.parse(process.env);
const prisma = createPrismaClient({ databaseUrl: env.DATABASE_URL });
const connection = createBullMqConnection(env.REDIS_URL);
startHeartbeat();

const backfillWorker = new Worker(
  NHL_INGEST_BACKFILL_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      { workerName: WORKER_NAME, queueName: NHL_INGEST_BACKFILL_QUEUE, jobId: job.id ?? 'unknown' },
      () => processIngestNhlDataJob(job),
    ),
  { connection },
);

const dailyWorker = new Worker(
  NHL_INGEST_DAILY_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      { workerName: WORKER_NAME, queueName: NHL_INGEST_DAILY_QUEUE, jobId: job.id ?? 'unknown' },
      () => processIngestNhlDataJob(job),
    ),
  { connection },
);

const recomputeWorker = new Worker(
  PROJECTIONS_RECOMPUTE_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      {
        workerName: WORKER_NAME,
        queueName: PROJECTIONS_RECOMPUTE_QUEUE,
        jobId: job.id ?? 'unknown',
      },
      () => processRecomputeProjectionsJob(job),
    ),
  { connection },
);

const workers = [backfillWorker, dailyWorker, recomputeWorker];
for (const worker of workers) {
  worker.on('failed', (job, error) => {
    console.error(`[${WORKER_NAME}] job ${job?.id ?? 'unknown'} on ${worker.name} failed:`, error);
  });
}

console.log(
  `[${WORKER_NAME}] listening on "${NHL_INGEST_BACKFILL_QUEUE}", "${NHL_INGEST_DAILY_QUEUE}", ` +
    `"${PROJECTIONS_RECOMPUTE_QUEUE}"`,
);

let shuttingDown = false;
async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[${WORKER_NAME}] received ${signal}, shutting down...`);
  await Promise.all(workers.map((worker) => worker.close()));
  await prisma.$disconnect();
  connection.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
