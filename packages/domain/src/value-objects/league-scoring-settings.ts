export type ScoringFormat = 'HEAD_TO_HEAD_CATEGORIES' | 'HEAD_TO_HEAD_POINTS' | 'ROTISSERIE';

/**
 * A single scoring category. `pointValue` is set for points leagues; `higherIsBetter` matters for
 * category leagues where a lower value wins the category (e.g. goals-against-average).
 */
export interface ScoringCategory {
  readonly statKey: string;
  readonly displayName: string;
  readonly appliesTo: 'SKATER' | 'GOALIE';
  readonly pointValue: number | null;
  readonly higherIsBetter: boolean;
  readonly sortOrder: number;
}

/**
 * League-wide scoring configuration. Never hard-coded per league — see
 * docs/13-coding-standards.md ("No hard-coded league rules").
 */
export interface LeagueScoringSettings {
  readonly format: ScoringFormat;
  readonly categories: readonly ScoringCategory[];
}
