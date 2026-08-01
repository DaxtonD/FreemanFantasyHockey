export type KeeperCostFormula = 'ROUND_PENALTY' | 'FLAT_AUCTION_VALUE' | 'PREVIOUS_ROUND';

export interface KeeperRule {
  readonly leagueId: string;
  readonly maxKeepers: number;
  readonly costFormula: KeeperCostFormula;
}

export interface KeeperSelection {
  readonly id: string;
  readonly leagueId: string;
  readonly season: string;
  readonly teamId: string;
  readonly playerId: string;
  readonly cost: number | null;
  readonly previousDraftRound: number | null;
}
