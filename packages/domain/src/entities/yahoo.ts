/**
 * Everything in this file is the anti-corruption boundary for Yahoo Fantasy — see
 * docs/08-data-ingestion-architecture.md. These types describe the *link* between our internal
 * entities and Yahoo, never a copy of Yahoo's own response shape.
 */

export interface YahooAccount {
  readonly id: string;
  readonly userId: string;
  readonly yahooGuid: string;
  /** Encrypted at rest; decrypted only inside modules/yahoo-integration. */
  readonly encryptedAccessToken: string;
  readonly encryptedRefreshToken: string;
  readonly tokenExpiresAt: Date;
  readonly scopes: readonly string[];
}

export type FantasyProvider = 'YAHOO';

export interface YahooLeagueLink {
  readonly id: string;
  readonly leagueId: string;
  readonly provider: FantasyProvider;
  readonly externalLeagueKey: string;
  readonly lastSyncedAt: Date | null;
}

export interface YahooSyncCursor {
  readonly leagueId: string;
  /** Opaque, provider-defined cursor/token used to fetch only what changed since last poll. */
  readonly cursor: string | null;
  readonly updatedAt: Date;
}
