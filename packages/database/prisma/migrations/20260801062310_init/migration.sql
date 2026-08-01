-- CreateEnum
CREATE TYPE "NotificationAlertType" AS ENUM ('INJURY', 'LINE_CHANGE', 'PROMOTION_DEMOTION', 'WAIVER_RECOMMENDATION', 'GOALIE_CONFIRMATION', 'DRAFT_REMINDER', 'MATCHUP_ALERT', 'AI_INSIGHT');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('PUSH', 'IN_APP', 'EMAIL');

-- CreateEnum
CREATE TYPE "AiProviderKind" AS ENUM ('OLLAMA', 'CLOUD');

-- CreateEnum
CREATE TYPE "AiVerbosity" AS ENUM ('CONCISE', 'STANDARD', 'DETAILED');

-- CreateEnum
CREATE TYPE "FantasyProvider" AS ENUM ('YAHOO');

-- CreateEnum
CREATE TYPE "PrimaryPosition" AS ENUM ('C', 'LW', 'RW', 'D', 'G');

-- CreateEnum
CREATE TYPE "ShootsCatches" AS ENUM ('L', 'R');

-- CreateEnum
CREATE TYPE "GameStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'FINAL', 'POSTPONED');

-- CreateEnum
CREATE TYPE "ScoringFormat" AS ENUM ('HEAD_TO_HEAD_CATEGORIES', 'HEAD_TO_HEAD_POINTS', 'ROTISSERIE');

-- CreateEnum
CREATE TYPE "PrimaryPositionGroup" AS ENUM ('SKATER', 'GOALIE');

-- CreateEnum
CREATE TYPE "RosterPosition" AS ENUM ('C', 'LW', 'RW', 'D', 'G', 'UTIL', 'BN', 'IR');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('ADD', 'DROP', 'TRADE', 'WAIVER_CLAIM');

-- CreateEnum
CREATE TYPE "PlayerStatus" AS ENUM ('ACTIVE', 'INJURED', 'IR', 'OUT', 'MINORS', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "DraftType" AS ENUM ('SNAKE', 'AUCTION', 'KEEPER_SNAKE');

-- CreateEnum
CREATE TYPE "DraftStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETE');

-- CreateEnum
CREATE TYPE "KeeperCostFormula" AS ENUM ('ROUND_PENALTY', 'FLAT_AUCTION_VALUE', 'PREVIOUS_ROUND');

-- CreateEnum
CREATE TYPE "ProjectionHorizon" AS ENUM ('NEXT_GAME', 'WEEK', 'REST_OF_SEASON', 'DRAFT_YEAR');

-- CreateEnum
CREATE TYPE "MatchupStatus" AS ENUM ('UPCOMING', 'IN_PROGRESS', 'FINAL');

-- CreateEnum
CREATE TYPE "RecommendationType" AS ENUM ('DRAFT_PICK', 'WAIVER_ADD', 'STREAMER', 'SIT_START', 'TRADE', 'KEEPER');

-- CreateEnum
CREATE TYPE "RecommendationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DISMISSED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ExplanationSubjectType" AS ENUM ('RECOMMENDATION', 'PROJECTION', 'KEEPER_DECISION', 'DRAFT_PICK', 'MATCHUP');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'READ');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('RUNNING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "alertType" "NotificationAlertType" NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_settings" (
    "userId" TEXT NOT NULL,
    "providerOverride" "AiProviderKind",
    "verbosity" "AiVerbosity" NOT NULL DEFAULT 'STANDARD',

    CONSTRAINT "ai_settings_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "push_subscriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dhKey" TEXT NOT NULL,
    "authKey" TEXT NOT NULL,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yahoo_accounts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "yahooGuid" TEXT NOT NULL,
    "encryptedAccessToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "scopes" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yahoo_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yahoo_league_links" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "provider" "FantasyProvider" NOT NULL DEFAULT 'YAHOO',
    "externalLeagueKey" TEXT NOT NULL,
    "lastSyncedAt" TIMESTAMP(3),

    CONSTRAINT "yahoo_league_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yahoo_sync_cursors" (
    "leagueId" TEXT NOT NULL,
    "cursor" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yahoo_sync_cursors_pkey" PRIMARY KEY ("leagueId")
);

-- CreateTable
CREATE TABLE "nhl_teams" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "abbreviation" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "conference" TEXT NOT NULL,
    "division" TEXT NOT NULL,

    CONSTRAINT "nhl_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nhl_players" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "birthDate" TIMESTAMP(3),
    "nationality" TEXT,
    "shootsCatches" "ShootsCatches",
    "primaryPosition" "PrimaryPosition" NOT NULL,
    "currentNhlTeamId" TEXT,

    CONSTRAINT "nhl_players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "gameDate" TIMESTAMP(3) NOT NULL,
    "homeTeamId" TEXT NOT NULL,
    "awayTeamId" TEXT NOT NULL,
    "homeScore" INTEGER,
    "awayScore" INTEGER,
    "status" "GameStatus" NOT NULL DEFAULT 'SCHEDULED',

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skater_game_logs" (
    "id" TEXT NOT NULL,
    "nhlPlayerId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 1,
    "goals" INTEGER NOT NULL DEFAULT 0,
    "assists" INTEGER NOT NULL DEFAULT 0,
    "shots" INTEGER NOT NULL DEFAULT 0,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "blockedShots" INTEGER NOT NULL DEFAULT 0,
    "penaltyMinutes" INTEGER NOT NULL DEFAULT 0,
    "powerPlayPoints" INTEGER NOT NULL DEFAULT 0,
    "shortHandedPoints" INTEGER NOT NULL DEFAULT 0,
    "timeOnIceSeconds" INTEGER NOT NULL DEFAULT 0,
    "plusMinus" INTEGER NOT NULL DEFAULT 0,
    "faceoffWins" INTEGER NOT NULL DEFAULT 0,
    "faceoffLosses" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "skater_game_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goalie_game_logs" (
    "id" TEXT NOT NULL,
    "nhlPlayerId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 1,
    "gamesStarted" INTEGER NOT NULL DEFAULT 0,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "overtimeLosses" INTEGER NOT NULL DEFAULT 0,
    "shotsAgainst" INTEGER NOT NULL DEFAULT 0,
    "saves" INTEGER NOT NULL DEFAULT 0,
    "goalsAgainst" INTEGER NOT NULL DEFAULT 0,
    "shutouts" INTEGER NOT NULL DEFAULT 0,
    "timeOnIceSeconds" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "goalie_game_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skater_season_stats" (
    "id" TEXT NOT NULL,
    "nhlPlayerId" TEXT NOT NULL,
    "nhlTeamId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 0,
    "goals" INTEGER NOT NULL DEFAULT 0,
    "assists" INTEGER NOT NULL DEFAULT 0,
    "shots" INTEGER NOT NULL DEFAULT 0,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "blockedShots" INTEGER NOT NULL DEFAULT 0,
    "penaltyMinutes" INTEGER NOT NULL DEFAULT 0,
    "powerPlayPoints" INTEGER NOT NULL DEFAULT 0,
    "shortHandedPoints" INTEGER NOT NULL DEFAULT 0,
    "timeOnIceSeconds" INTEGER NOT NULL DEFAULT 0,
    "plusMinus" INTEGER NOT NULL DEFAULT 0,
    "faceoffWins" INTEGER NOT NULL DEFAULT 0,
    "faceoffLosses" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "skater_season_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goalie_season_stats" (
    "id" TEXT NOT NULL,
    "nhlPlayerId" TEXT NOT NULL,
    "nhlTeamId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 0,
    "gamesStarted" INTEGER NOT NULL DEFAULT 0,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "overtimeLosses" INTEGER NOT NULL DEFAULT 0,
    "shotsAgainst" INTEGER NOT NULL DEFAULT 0,
    "saves" INTEGER NOT NULL DEFAULT 0,
    "goalsAgainst" INTEGER NOT NULL DEFAULT 0,
    "shutouts" INTEGER NOT NULL DEFAULT 0,
    "timeOnIceSeconds" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "goalie_season_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leagues" (
    "id" TEXT NOT NULL,
    "provider" "FantasyProvider" NOT NULL,
    "name" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "scoringFormat" "ScoringFormat" NOT NULL,
    "isKeeperLeague" BOOLEAN NOT NULL DEFAULT false,
    "currentScoringPeriod" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leagues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "league_scoring_categories" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "statKey" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "appliesTo" "PrimaryPositionGroup" NOT NULL,
    "pointValue" DOUBLE PRECISION,
    "higherIsBetter" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "league_scoring_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roster_slot_rules" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "position" "RosterPosition" NOT NULL,
    "count" INTEGER NOT NULL,
    "isBench" BOOLEAN NOT NULL DEFAULT false,
    "isInjuredReserve" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "roster_slot_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "managers" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "userId" TEXT,
    "externalManagerKey" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,

    CONSTRAINT "managers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teams" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "externalTeamKey" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roster_entries" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "slot" "RosterPosition" NOT NULL,
    "start" TIMESTAMP(3) NOT NULL,
    "end" TIMESTAMP(3),

    CONSTRAINT "roster_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "teamId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "relatedTeamId" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" TEXT NOT NULL,
    "nhlPlayerId" TEXT NOT NULL,
    "fantasyEligiblePositions" "RosterPosition"[],
    "status" "PlayerStatus" NOT NULL DEFAULT 'ACTIVE',
    "lineNumber" INTEGER,
    "powerPlayUnit" INTEGER,
    "recentAverageToiSeconds" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drafts" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "type" "DraftType" NOT NULL,
    "status" "DraftStatus" NOT NULL DEFAULT 'SCHEDULED',
    "scheduledAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "drafts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "draft_picks" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "pickNumber" INTEGER NOT NULL,
    "round" INTEGER NOT NULL,
    "teamId" TEXT NOT NULL,
    "playerId" TEXT,
    "isKeeperPick" BOOLEAN NOT NULL DEFAULT false,
    "madeAt" TIMESTAMP(3),

    CONSTRAINT "draft_picks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keeper_rules" (
    "leagueId" TEXT NOT NULL,
    "maxKeepers" INTEGER NOT NULL,
    "costFormula" "KeeperCostFormula" NOT NULL,

    CONSTRAINT "keeper_rules_pkey" PRIMARY KEY ("leagueId")
);

-- CreateTable
CREATE TABLE "keeper_selections" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "cost" DOUBLE PRECISION,
    "previousDraftRound" INTEGER,

    CONSTRAINT "keeper_selections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projections" (
    "id" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "horizon" "ProjectionHorizon" NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3),
    "statLine" JSONB NOT NULL,
    "confidenceValue" DOUBLE PRECISION NOT NULL,
    "confidenceBasis" TEXT NOT NULL,
    "explanationData" JSONB NOT NULL,
    "modelVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matchups" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "opponentTeamId" TEXT NOT NULL,
    "scoringPeriod" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" "MatchupStatus" NOT NULL DEFAULT 'UPCOMING',

    CONSTRAINT "matchups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matchup_analyses" (
    "id" TEXT NOT NULL,
    "matchupId" TEXT NOT NULL,
    "categoryProbabilities" JSONB NOT NULL,
    "overallWinProbability" DOUBLE PRECISION NOT NULL,
    "scheduleAdvantageGamesDelta" INTEGER NOT NULL DEFAULT 0,
    "modelVersion" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "matchup_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "teamId" TEXT,
    "type" "RecommendationType" NOT NULL,
    "payload" JSONB NOT NULL,
    "supportingData" JSONB NOT NULL,
    "confidenceValue" DOUBLE PRECISION NOT NULL,
    "confidenceBasis" TEXT NOT NULL,
    "expectedImpact" JSONB NOT NULL,
    "status" "RecommendationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_explanations" (
    "id" TEXT NOT NULL,
    "subjectType" "ExplanationSubjectType" NOT NULL,
    "subjectId" TEXT NOT NULL,
    "recommendationId" TEXT,
    "prompt" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_explanations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "domain_event_log" (
    "id" TEXT NOT NULL,
    "leagueId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "domain_event_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_records" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationAlertType" NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),

    CONSTRAINT "notification_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_runs" (
    "id" TEXT NOT NULL,
    "workerName" TEXT NOT NULL,
    "queueName" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'RUNNING',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "error" TEXT,

    CONSTRAINT "job_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_userId_alertType_channel_key" ON "notification_preferences"("userId", "alertType", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_endpoint_key" ON "push_subscriptions"("endpoint");

-- CreateIndex
CREATE UNIQUE INDEX "yahoo_accounts_userId_key" ON "yahoo_accounts"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "yahoo_accounts_yahooGuid_key" ON "yahoo_accounts"("yahooGuid");

-- CreateIndex
CREATE UNIQUE INDEX "yahoo_league_links_leagueId_key" ON "yahoo_league_links"("leagueId");

-- CreateIndex
CREATE UNIQUE INDEX "yahoo_league_links_provider_externalLeagueKey_key" ON "yahoo_league_links"("provider", "externalLeagueKey");

-- CreateIndex
CREATE UNIQUE INDEX "nhl_teams_externalId_key" ON "nhl_teams"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "nhl_teams_abbreviation_key" ON "nhl_teams"("abbreviation");

-- CreateIndex
CREATE UNIQUE INDEX "nhl_players_externalId_key" ON "nhl_players"("externalId");

-- CreateIndex
CREATE INDEX "nhl_players_currentNhlTeamId_idx" ON "nhl_players"("currentNhlTeamId");

-- CreateIndex
CREATE UNIQUE INDEX "games_externalId_key" ON "games"("externalId");

-- CreateIndex
CREATE INDEX "games_season_idx" ON "games"("season");

-- CreateIndex
CREATE INDEX "skater_game_logs_season_idx" ON "skater_game_logs"("season");

-- CreateIndex
CREATE UNIQUE INDEX "skater_game_logs_nhlPlayerId_gameId_key" ON "skater_game_logs"("nhlPlayerId", "gameId");

-- CreateIndex
CREATE INDEX "goalie_game_logs_season_idx" ON "goalie_game_logs"("season");

-- CreateIndex
CREATE UNIQUE INDEX "goalie_game_logs_nhlPlayerId_gameId_key" ON "goalie_game_logs"("nhlPlayerId", "gameId");

-- CreateIndex
CREATE INDEX "skater_season_stats_season_idx" ON "skater_season_stats"("season");

-- CreateIndex
CREATE UNIQUE INDEX "skater_season_stats_nhlPlayerId_nhlTeamId_season_key" ON "skater_season_stats"("nhlPlayerId", "nhlTeamId", "season");

-- CreateIndex
CREATE INDEX "goalie_season_stats_season_idx" ON "goalie_season_stats"("season");

-- CreateIndex
CREATE UNIQUE INDEX "goalie_season_stats_nhlPlayerId_nhlTeamId_season_key" ON "goalie_season_stats"("nhlPlayerId", "nhlTeamId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "league_scoring_categories_leagueId_statKey_key" ON "league_scoring_categories"("leagueId", "statKey");

-- CreateIndex
CREATE UNIQUE INDEX "roster_slot_rules_leagueId_position_key" ON "roster_slot_rules"("leagueId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "managers_leagueId_externalManagerKey_key" ON "managers"("leagueId", "externalManagerKey");

-- CreateIndex
CREATE UNIQUE INDEX "teams_leagueId_externalTeamKey_key" ON "teams"("leagueId", "externalTeamKey");

-- CreateIndex
CREATE INDEX "roster_entries_teamId_end_idx" ON "roster_entries"("teamId", "end");

-- CreateIndex
CREATE INDEX "roster_entries_playerId_end_idx" ON "roster_entries"("playerId", "end");

-- CreateIndex
CREATE INDEX "transactions_leagueId_occurredAt_idx" ON "transactions"("leagueId", "occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "players_nhlPlayerId_key" ON "players"("nhlPlayerId");

-- CreateIndex
CREATE UNIQUE INDEX "drafts_leagueId_key" ON "drafts"("leagueId");

-- CreateIndex
CREATE UNIQUE INDEX "draft_picks_draftId_pickNumber_key" ON "draft_picks"("draftId", "pickNumber");

-- CreateIndex
CREATE UNIQUE INDEX "keeper_selections_leagueId_season_playerId_key" ON "keeper_selections"("leagueId", "season", "playerId");

-- CreateIndex
CREATE INDEX "projections_playerId_season_horizon_idx" ON "projections"("playerId", "season", "horizon");

-- CreateIndex
CREATE INDEX "matchups_leagueId_scoringPeriod_idx" ON "matchups"("leagueId", "scoringPeriod");

-- CreateIndex
CREATE UNIQUE INDEX "matchups_teamId_opponentTeamId_scoringPeriod_key" ON "matchups"("teamId", "opponentTeamId", "scoringPeriod");

-- CreateIndex
CREATE UNIQUE INDEX "matchup_analyses_matchupId_key" ON "matchup_analyses"("matchupId");

-- CreateIndex
CREATE INDEX "recommendations_userId_leagueId_status_idx" ON "recommendations"("userId", "leagueId", "status");

-- CreateIndex
CREATE INDEX "ai_explanations_subjectType_subjectId_idx" ON "ai_explanations"("subjectType", "subjectId");

-- CreateIndex
CREATE INDEX "domain_event_log_leagueId_occurredAt_idx" ON "domain_event_log"("leagueId", "occurredAt");

-- CreateIndex
CREATE INDEX "notification_records_userId_status_idx" ON "notification_records"("userId", "status");

-- CreateIndex
CREATE INDEX "job_runs_workerName_queueName_startedAt_idx" ON "job_runs"("workerName", "queueName", "startedAt");

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_settings" ADD CONSTRAINT "ai_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yahoo_accounts" ADD CONSTRAINT "yahoo_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yahoo_league_links" ADD CONSTRAINT "yahoo_league_links_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nhl_players" ADD CONSTRAINT "nhl_players_currentNhlTeamId_fkey" FOREIGN KEY ("currentNhlTeamId") REFERENCES "nhl_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_homeTeamId_fkey" FOREIGN KEY ("homeTeamId") REFERENCES "nhl_teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_awayTeamId_fkey" FOREIGN KEY ("awayTeamId") REFERENCES "nhl_teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skater_game_logs" ADD CONSTRAINT "skater_game_logs_nhlPlayerId_fkey" FOREIGN KEY ("nhlPlayerId") REFERENCES "nhl_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skater_game_logs" ADD CONSTRAINT "skater_game_logs_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goalie_game_logs" ADD CONSTRAINT "goalie_game_logs_nhlPlayerId_fkey" FOREIGN KEY ("nhlPlayerId") REFERENCES "nhl_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goalie_game_logs" ADD CONSTRAINT "goalie_game_logs_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skater_season_stats" ADD CONSTRAINT "skater_season_stats_nhlPlayerId_fkey" FOREIGN KEY ("nhlPlayerId") REFERENCES "nhl_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skater_season_stats" ADD CONSTRAINT "skater_season_stats_nhlTeamId_fkey" FOREIGN KEY ("nhlTeamId") REFERENCES "nhl_teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goalie_season_stats" ADD CONSTRAINT "goalie_season_stats_nhlPlayerId_fkey" FOREIGN KEY ("nhlPlayerId") REFERENCES "nhl_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goalie_season_stats" ADD CONSTRAINT "goalie_season_stats_nhlTeamId_fkey" FOREIGN KEY ("nhlTeamId") REFERENCES "nhl_teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "league_scoring_categories" ADD CONSTRAINT "league_scoring_categories_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roster_slot_rules" ADD CONSTRAINT "roster_slot_rules_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managers" ADD CONSTRAINT "managers_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managers" ADD CONSTRAINT "managers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "managers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roster_entries" ADD CONSTRAINT "roster_entries_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roster_entries" ADD CONSTRAINT "roster_entries_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_nhlPlayerId_fkey" FOREIGN KEY ("nhlPlayerId") REFERENCES "nhl_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drafts" ADD CONSTRAINT "drafts_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "draft_picks" ADD CONSTRAINT "draft_picks_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "drafts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "draft_picks" ADD CONSTRAINT "draft_picks_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "draft_picks" ADD CONSTRAINT "draft_picks_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keeper_rules" ADD CONSTRAINT "keeper_rules_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keeper_selections" ADD CONSTRAINT "keeper_selections_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keeper_selections" ADD CONSTRAINT "keeper_selections_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keeper_selections" ADD CONSTRAINT "keeper_selections_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projections" ADD CONSTRAINT "projections_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matchups" ADD CONSTRAINT "matchups_opponentTeamId_fkey" FOREIGN KEY ("opponentTeamId") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matchup_analyses" ADD CONSTRAINT "matchup_analyses_matchupId_fkey" FOREIGN KEY ("matchupId") REFERENCES "matchups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_explanations" ADD CONSTRAINT "ai_explanations_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES "recommendations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_records" ADD CONSTRAINT "notification_records_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
