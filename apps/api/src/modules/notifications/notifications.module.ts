import { Module } from '@nestjs/common';

/**
 * Push subscription management and notification history. Delivery itself happens in
 * workers/notifications — see docs/06-pwa-architecture.md and docs/09-background-workers.md.
 * Implementation lands in docs/11-roadmap-mvp.md Phase 6.
 */
@Module({})
export class NotificationsModule {}
