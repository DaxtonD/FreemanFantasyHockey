import { Worker } from 'bullmq';
import { createPrismaClient, runTrackedJob } from '@freeman/database';
import { envSchema } from './env.js';
import { startHeartbeat } from './heartbeat.js';
import { createBullMqConnection } from './redis-connection.js';
import { YAHOO_SYNC_DRAFT_QUEUE, YAHOO_SYNC_LEAGUE_QUEUE } from './queues.js';
import { processSyncLeagueJob } from './processors/sync-league.processor.js';
import { processSyncDraftJob } from './processors/sync-draft.processor.js';

const WORKER_NAME = 'yahoo-sync';

const env = envSchema.parse(process.env);
const prisma = createPrismaClient({ databaseUrl: env.DATABASE_URL });
const connection = createBullMqConnection(env.REDIS_URL);
startHeartbeat();

const leagueWorker = new Worker(
  YAHOO_SYNC_LEAGUE_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      { workerName: WORKER_NAME, queueName: YAHOO_SYNC_LEAGUE_QUEUE, jobId: job.id ?? 'unknown' },
      () => processSyncLeagueJob(job),
    ),
  { connection },
);

const draftWorker = new Worker(
  YAHOO_SYNC_DRAFT_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      { workerName: WORKER_NAME, queueName: YAHOO_SYNC_DRAFT_QUEUE, jobId: job.id ?? 'unknown' },
      () => processSyncDraftJob(job),
    ),
  { connection },
);

for (const worker of [leagueWorker, draftWorker]) {
  worker.on('failed', (job, error) => {
    console.error(`[${WORKER_NAME}] job ${job?.id ?? 'unknown'} on ${worker.name} failed:`, error);
  });
}

console.log(
  `[${WORKER_NAME}] listening on "${YAHOO_SYNC_LEAGUE_QUEUE}" and "${YAHOO_SYNC_DRAFT_QUEUE}"`,
);

let shuttingDown = false;
async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[${WORKER_NAME}] received ${signal}, shutting down...`);
  await Promise.all([leagueWorker.close(), draftWorker.close()]);
  await prisma.$disconnect();
  connection.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
