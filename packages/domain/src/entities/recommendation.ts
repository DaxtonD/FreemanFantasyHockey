import type { ConfidenceScore } from '../value-objects/confidence-score.js';

export type RecommendationType =
  'DRAFT_PICK' | 'WAIVER_ADD' | 'STREAMER' | 'SIT_START' | 'TRADE' | 'KEEPER';

export type RecommendationStatus = 'PENDING' | 'ACCEPTED' | 'DISMISSED' | 'EXPIRED';

export interface ExpectedImpact {
  readonly metric: string;
  readonly delta: number;
}

/**
 * Every recommendation stores the recommendation itself, the supporting data snapshot, a
 * confidence score, expected impact, and a timestamp — this is a stated non-negotiable, see
 * docs/02-domain-model.md (Recommendation Engine).
 */
export interface Recommendation {
  readonly id: string;
  readonly userId: string;
  readonly leagueId: string;
  readonly teamId: string | null;
  readonly type: RecommendationType;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly supportingData: Readonly<Record<string, unknown>>;
  readonly confidence: ConfidenceScore;
  readonly expectedImpact: readonly ExpectedImpact[];
  readonly status: RecommendationStatus;
  readonly createdAt: Date;
}

export interface TradeProposal {
  readonly id: string;
  readonly leagueId: string;
  readonly proposingTeamId: string;
  readonly receivingTeamId: string;
  readonly playersOffered: readonly string[];
  readonly playersRequested: readonly string[];
  readonly createdAt: Date;
}

export interface TradeEvaluation {
  readonly tradeProposalId: string;
  readonly teamId: string;
  readonly netValueDelta: number;
  readonly categoryImpact: ReadonlyMap<string, number>;
  readonly recommendation: 'ACCEPT' | 'REJECT' | 'COUNTER';
}
