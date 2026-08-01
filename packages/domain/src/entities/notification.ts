import type { NotificationAlertType, NotificationChannel } from './identity.js';

export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'READ';

export interface NotificationRecord {
  readonly id: string;
  readonly userId: string;
  readonly type: NotificationAlertType;
  readonly channel: NotificationChannel;
  readonly title: string;
  readonly body: string;
  readonly data: Readonly<Record<string, unknown>>;
  readonly status: NotificationStatus;
  readonly createdAt: Date;
  readonly sentAt: Date | null;
  readonly readAt: Date | null;
}
