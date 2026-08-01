import type { KeeperRule, Player, Team } from '@freeman/domain';

export interface KeeperRecommendation {
  readonly player: Player;
  readonly keepValue: number;
  readonly draftFreshValue: number;
  readonly recommendation: 'KEEP' | 'DO_NOT_KEEP' | 'MARGINAL';
}

/**
 * Helps managers decide who to keep, trade, or release by weighing current keeper cost against
 * long-term projected value and future draft value — see
 * docs/02-domain-model.md (Keeper League Intelligence).
 */
export interface KeeperValuationEngine {
  evaluateKeepers(
    team: Team,
    candidatePlayers: readonly Player[],
    rule: KeeperRule,
  ): Promise<readonly KeeperRecommendation[]>;
}
