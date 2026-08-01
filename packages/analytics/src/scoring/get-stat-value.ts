import type { StatLine } from '@freeman/domain';

/**
 * Looks up a scoring category's raw counting-stat value on a StatLine by statKey.
 * Returns null when the category doesn't apply to this StatLine's kind (e.g. a goalie
 * category evaluated against a skater's line) rather than silently coercing to 0 — callers
 * decide whether "not applicable" and "zero" should be treated differently.
 */
export function getStatValue(statLine: StatLine, statKey: string): number | null {
  if (statLine.kind === 'SKATER') {
    const value = (statLine.stats as unknown as Record<string, number>)[statKey];
    return typeof value === 'number' ? value : null;
  }
  const value = (statLine.stats as unknown as Record<string, number>)[statKey];
  return typeof value === 'number' ? value : null;
}
