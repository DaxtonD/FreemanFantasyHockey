import { describe, expect, it } from 'vitest';
import type { LeagueScoringSettings, StatLine } from '@freeman/domain';
import { emptySkaterStatLine } from '@freeman/domain';
import { extractCategoryValues, scoreFantasyPoints } from './score-stat-line.js';

const pointsLeague: LeagueScoringSettings = {
  format: 'HEAD_TO_HEAD_POINTS',
  categories: [
    {
      statKey: 'goals',
      displayName: 'Goals',
      appliesTo: 'SKATER',
      pointValue: 3,
      higherIsBetter: true,
      sortOrder: 1,
    },
    {
      statKey: 'assists',
      displayName: 'Assists',
      appliesTo: 'SKATER',
      pointValue: 2,
      higherIsBetter: true,
      sortOrder: 2,
    },
    {
      statKey: 'saves',
      displayName: 'Saves',
      appliesTo: 'GOALIE',
      pointValue: 0.2,
      higherIsBetter: true,
      sortOrder: 3,
    },
  ],
};

function skaterLine(overrides: Partial<ReturnType<typeof emptySkaterStatLine>>): StatLine {
  return { kind: 'SKATER', stats: { ...emptySkaterStatLine(), ...overrides } };
}

describe('scoreFantasyPoints', () => {
  it('sums pointValue * rawValue for categories applying to the stat line kind', () => {
    const line = skaterLine({ goals: 2, assists: 1 });
    expect(scoreFantasyPoints(line, pointsLeague)).toBe(2 * 3 + 1 * 2);
  });

  it('ignores categories that do not apply to the stat line kind', () => {
    const line = skaterLine({ goals: 1, assists: 0 });
    // the GOALIE 'saves' category must not contribute to a skater's score
    expect(scoreFantasyPoints(line, pointsLeague)).toBe(3);
  });
});

describe('extractCategoryValues', () => {
  it('returns only categories applicable to the stat line kind, keyed by statKey', () => {
    const line = skaterLine({ goals: 4, assists: 5 });
    expect(extractCategoryValues(line, pointsLeague)).toEqual({ goals: 4, assists: 5 });
  });
});
