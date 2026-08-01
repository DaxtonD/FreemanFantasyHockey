export interface User {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type NotificationAlertType =
  | 'INJURY'
  | 'LINE_CHANGE'
  | 'PROMOTION_DEMOTION'
  | 'WAIVER_RECOMMENDATION'
  | 'GOALIE_CONFIRMATION'
  | 'DRAFT_REMINDER'
  | 'MATCHUP_ALERT'
  | 'AI_INSIGHT';

export type NotificationChannel = 'PUSH' | 'IN_APP' | 'EMAIL';

export interface NotificationPreference {
  readonly id: string;
  readonly userId: string;
  readonly alertType: NotificationAlertType;
  readonly channel: NotificationChannel;
  readonly enabled: boolean;
}

export type AiProviderKind = 'OLLAMA' | 'CLOUD';
export type AiVerbosity = 'CONCISE' | 'STANDARD' | 'DETAILED';

export interface AiSettings {
  readonly userId: string;
  readonly providerOverride: AiProviderKind | null;
  readonly verbosity: AiVerbosity;
}

export interface PushSubscription {
  readonly id: string;
  readonly userId: string;
  readonly endpoint: string;
  readonly p256dhKey: string;
  readonly authKey: string;
  readonly userAgent: string | null;
  readonly createdAt: Date;
}
