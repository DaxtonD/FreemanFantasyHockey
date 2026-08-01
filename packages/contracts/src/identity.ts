import { z } from 'zod';

export const userDtoSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string().min(1),
  createdAt: z.coerce.date(),
});
export type UserDto = z.infer<typeof userDtoSchema>;

export const notificationAlertTypeSchema = z.enum([
  'INJURY',
  'LINE_CHANGE',
  'PROMOTION_DEMOTION',
  'WAIVER_RECOMMENDATION',
  'GOALIE_CONFIRMATION',
  'DRAFT_REMINDER',
  'MATCHUP_ALERT',
  'AI_INSIGHT',
]);
export type NotificationAlertTypeDto = z.infer<typeof notificationAlertTypeSchema>;

export const notificationChannelSchema = z.enum(['PUSH', 'IN_APP', 'EMAIL']);

export const notificationPreferenceDtoSchema = z.object({
  alertType: notificationAlertTypeSchema,
  channel: notificationChannelSchema,
  enabled: z.boolean(),
});
export type NotificationPreferenceDto = z.infer<typeof notificationPreferenceDtoSchema>;

export const aiSettingsDtoSchema = z.object({
  providerOverride: z.enum(['OLLAMA', 'CLOUD']).nullable(),
  verbosity: z.enum(['CONCISE', 'STANDARD', 'DETAILED']),
});
export type AiSettingsDto = z.infer<typeof aiSettingsDtoSchema>;

export const pushSubscriptionRequestSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
  userAgent: z.string().nullable().optional(),
});
export type PushSubscriptionRequest = z.infer<typeof pushSubscriptionRequestSchema>;
