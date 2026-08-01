import type { LeagueScoringSettings, StatLine } from '@freeman/domain';
import { getStatValue } from './get-stat-value.js';

/**
 * Raw counting-stat value per scoring category, keyed by statKey — used directly for
 * category-format leagues (compare against an opponent's category values) and as the input to
 * scoreFantasyPoints for points-format leagues. Categories that don't apply to this StatLine's
 * kind (e.g. goalie categories on a skater line) are omitted, not zeroed.
 */
export function extractCategoryValues(
  statLine: StatLine,
  scoringSettings: LeagueScoringSettings,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const category of scoringSettings.categories) {
    if (category.appliesTo !== statLine.kind) {
      continue;
    }
    const value = getStatValue(statLine, category.statKey);
    if (value !== null) {
      result[category.statKey] = value;
    }
  }
  return result;
}

/**
 * Total fantasy points for a points-format league. Category-format leagues don't use a single
 * point total — see docs/03-database-design.md and LeagueScoringSettings.format.
 */
export function scoreFantasyPoints(
  statLine: StatLine,
  scoringSettings: LeagueScoringSettings,
): number {
  let total = 0;
  for (const category of scoringSettings.categories) {
    if (category.appliesTo !== statLine.kind || category.pointValue === null) {
      continue;
    }
    const value = getStatValue(statLine, category.statKey);
    if (value !== null) {
      total += value * category.pointValue;
    }
  }
  return total;
}
