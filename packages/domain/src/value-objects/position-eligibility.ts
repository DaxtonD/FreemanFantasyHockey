import type { RosterPosition } from './roster-configuration.js';

/** The set of positions a player may be started at, in a given league's eligibility rules. */
export interface PositionEligibility {
  readonly eligiblePositions: readonly Exclude<RosterPosition, 'BN' | 'IR' | 'UTIL'>[];
}

export function isEligibleFor(eligibility: PositionEligibility, position: RosterPosition): boolean {
  if (position === 'UTIL') {
    return eligibility.eligiblePositions.length > 0;
  }
  if (position === 'BN' || position === 'IR') {
    return true;
  }
  return eligibility.eligiblePositions.includes(position);
}
