export type DraftType = 'SNAKE' | 'AUCTION' | 'KEEPER_SNAKE';
export type DraftStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETE';

export interface Draft {
  readonly id: string;
  readonly leagueId: string;
  readonly type: DraftType;
  readonly status: DraftStatus;
  readonly scheduledAt: Date;
}

export interface DraftPick {
  readonly id: string;
  readonly draftId: string;
  readonly pickNumber: number;
  readonly round: number;
  readonly teamId: string;
  readonly playerId: string | null;
  readonly isKeeperPick: boolean;
  readonly madeAt: Date | null;
}
