import { z } from 'zod';
import { notificationAlertTypeSchema, notificationChannelSchema } from './identity.js';

export const notificationRecordDtoSchema = z.object({
  id: z.string(),
  type: notificationAlertTypeSchema,
  channel: notificationChannelSchema,
  title: z.string(),
  body: z.string(),
  data: z.record(z.string(), z.unknown()),
  status: z.enum(['PENDING', 'SENT', 'FAILED', 'READ']),
  createdAt: z.coerce.date(),
  readAt: z.coerce.date().nullable(),
});
export type NotificationRecordDto = z.infer<typeof notificationRecordDtoSchema>;
