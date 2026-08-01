/**
 * Domain events drive recommendation recalculation, WebSocket push, and notifications — see
 * docs/09-background-workers.md ("Event-driven triggering").
 */

interface BaseDomainEvent {
  readonly id: string;
  readonly occurredAt: Date;
  readonly leagueId: string;
}

export interface PlayerInjuredEvent extends BaseDomainEvent {
  readonly type: 'PLAYER_INJURED';
  readonly playerId: string;
  readonly status: string;
}

export interface LineChangedEvent extends BaseDomainEvent {
  readonly type: 'LINE_CHANGED';
  readonly playerId: string;
  readonly previousLine: number | null;
  readonly newLine: number | null;
}

export interface PlayerPromotedDemotedEvent extends BaseDomainEvent {
  readonly type: 'PLAYER_PROMOTED_DEMOTED';
  readonly playerId: string;
  readonly direction: 'PROMOTED' | 'DEMOTED';
}

export interface GoalieConfirmedEvent extends BaseDomainEvent {
  readonly type: 'GOALIE_CONFIRMED';
  readonly playerId: string;
  readonly gameId: string;
}

export interface RosterTransactionOccurredEvent extends BaseDomainEvent {
  readonly type: 'ROSTER_TRANSACTION_OCCURRED';
  readonly transactionId: string;
}

export interface WaiverClaimProcessedEvent extends BaseDomainEvent {
  readonly type: 'WAIVER_CLAIM_PROCESSED';
  readonly teamId: string;
  readonly playerId: string;
  readonly successful: boolean;
}

export type DomainEvent =
  | PlayerInjuredEvent
  | LineChangedEvent
  | PlayerPromotedDemotedEvent
  | GoalieConfirmedEvent
  | RosterTransactionOccurredEvent
  | WaiverClaimProcessedEvent;
