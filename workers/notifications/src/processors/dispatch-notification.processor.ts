import type { Job } from 'bullmq';
import webpush from 'web-push';
import type { PrismaClient } from '@freeman/database';

export interface DispatchNotificationJobData {
  readonly notificationRecordId: string;
}

/**
 * Delivers a single NotificationRecord over Web Push — see docs/06-pwa-architecture.md ("Push
 * notifications"). Covers every alert type in the product spec (injury, line change,
 * promotion/demotion, waiver recommendation, goalie confirmation, draft reminder, matchup
 * alert, AI insight) since they all resolve to the same NotificationRecord shape by the time
 * they reach this queue.
 */
export function createDispatchNotificationProcessor(prisma: PrismaClient) {
  return async (job: Job<DispatchNotificationJobData>): Promise<void> => {
    const record = await prisma.notificationRecord.findUniqueOrThrow({
      where: { id: job.data.notificationRecordId },
    });

    if (record.channel !== 'PUSH') {
      // IN_APP/EMAIL delivery is handled elsewhere; this processor only sends Web Push.
      return;
    }

    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: record.userId },
    });

    const payload = JSON.stringify({
      title: record.title,
      body: record.body,
      data: record.data,
    });

    const deliveries = await Promise.allSettled(
      subscriptions.map((subscription) =>
        webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dhKey, auth: subscription.authKey },
          },
          payload,
        ),
      ),
    );

    const anySucceeded = deliveries.some((result) => result.status === 'fulfilled');
    const failures = deliveries.filter(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    for (const failure of failures) {
      console.error(
        `[notifications] push delivery failed for record ${record.id}:`,
        failure.reason,
      );
    }

    await prisma.notificationRecord.update({
      where: { id: record.id },
      data:
        subscriptions.length === 0
          ? { status: 'FAILED' }
          : anySucceeded
            ? { status: 'SENT', sentAt: new Date() }
            : { status: 'FAILED' },
    });
  };
}
