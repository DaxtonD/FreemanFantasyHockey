import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { PrismaModule } from './infrastructure/prisma/prisma.module.js';
import { RedisModule } from './infrastructure/redis/redis.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { YahooIntegrationModule } from './modules/yahoo-integration/yahoo-integration.module.js';
import { NhlDataModule } from './modules/nhl-data/nhl-data.module.js';
import { PlayersModule } from './modules/players/players.module.js';
import { DraftModule } from './modules/draft/draft.module.js';
import { KeepersModule } from './modules/keepers/keepers.module.js';
import { ProjectionsModule } from './modules/projections/projections.module.js';
import { MatchupsModule } from './modules/matchups/matchups.module.js';
import { RecommendationsModule } from './modules/recommendations/recommendations.module.js';
import { EventsModule } from './modules/events/events.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { AiModule } from './modules/ai/ai.module.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    RedisModule,
    HealthModule,
    IdentityModule,
    YahooIntegrationModule,
    NhlDataModule,
    PlayersModule,
    DraftModule,
    KeepersModule,
    ProjectionsModule,
    MatchupsModule,
    RecommendationsModule,
    EventsModule,
    NotificationsModule,
    AiModule,
  ],
})
export class AppModule {}
