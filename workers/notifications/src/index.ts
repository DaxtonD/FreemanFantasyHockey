import { Worker } from 'bullmq';
import webpush from 'web-push';
import { createAIProvider } from '@freeman/ai';
import { createPrismaClient, runTrackedJob } from '@freeman/database';
import { envSchema } from './env.js';
import { startHeartbeat } from './heartbeat.js';
import { createBullMqConnection } from './redis-connection.js';
import { AI_EXPLAIN_QUEUE, NOTIFICATIONS_DISPATCH_QUEUE } from './queues.js';
import { createExplainProcessor } from './processors/explain.processor.js';
import { createDispatchNotificationProcessor } from './processors/dispatch-notification.processor.js';

const WORKER_NAME = 'notifications';

const env = envSchema.parse(process.env);
const prisma = createPrismaClient({ databaseUrl: env.DATABASE_URL });
const connection = createBullMqConnection(env.REDIS_URL);
startHeartbeat();

webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);

const aiProvider =
  env.AI_PROVIDER === 'ollama'
    ? createAIProvider({
        kind: 'ollama',
        ollama: { baseUrl: env.OLLAMA_BASE_URL, model: env.OLLAMA_MODEL },
      })
    : (() => {
        throw new Error(
          'AI_PROVIDER=cloud has no credentials wired up yet — see docs/11-roadmap-mvp.md',
        );
      })();

const explainProcessor = createExplainProcessor(prisma, aiProvider);
const dispatchProcessor = createDispatchNotificationProcessor(prisma);

const explainWorker = new Worker(
  AI_EXPLAIN_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      { workerName: WORKER_NAME, queueName: AI_EXPLAIN_QUEUE, jobId: job.id ?? 'unknown' },
      () => explainProcessor(job),
    ),
  { connection },
);

const dispatchWorker = new Worker(
  NOTIFICATIONS_DISPATCH_QUEUE,
  (job) =>
    runTrackedJob(
      prisma,
      {
        workerName: WORKER_NAME,
        queueName: NOTIFICATIONS_DISPATCH_QUEUE,
        jobId: job.id ?? 'unknown',
      },
      () => dispatchProcessor(job),
    ),
  { connection },
);

const workers = [explainWorker, dispatchWorker];
for (const worker of workers) {
  worker.on('failed', (job, error) => {
    console.error(`[${WORKER_NAME}] job ${job?.id ?? 'unknown'} on ${worker.name} failed:`, error);
  });
}

console.log(
  `[${WORKER_NAME}] listening on "${AI_EXPLAIN_QUEUE}" and "${NOTIFICATIONS_DISPATCH_QUEUE}" ` +
    `(AI provider: ${aiProvider.name})`,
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
