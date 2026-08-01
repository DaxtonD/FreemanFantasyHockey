import type { StatLine } from '../value-objects/stat-line.js';
import type { ConfidenceScore } from '../value-objects/confidence-score.js';

export type ProjectionHorizon = 'NEXT_GAME' | 'WEEK' | 'REST_OF_SEASON' | 'DRAFT_YEAR';

/**
 * League-agnostic raw stat-line projection — see docs/03-database-design.md ("Design rules")
 * on why fantasy value is derived from this at read time rather than persisted per league.
 */
export interface Projection {
  readonly id: string;
  readonly playerId: string;
  readonly season: string;
  readonly horizon: ProjectionHorizon;
  readonly periodStart: Date;
  readonly periodEnd: Date | null;
  readonly statLine: StatLine;
  readonly confidence: ConfidenceScore;
  readonly explanationData: Readonly<Record<string, unknown>>;
  readonly modelVersion: string;
  readonly createdAt: Date;
}
