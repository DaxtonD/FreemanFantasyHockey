export type ConfidenceBasis = 'SAMPLE_SIZE' | 'MODEL' | 'RULE_BASED' | 'INSUFFICIENT_DATA';

/** A bounded [0,1] confidence value that must always declare how it was derived. */
export interface ConfidenceScore {
  readonly value: number;
  readonly basis: ConfidenceBasis;
}

export function createConfidenceScore(value: number, basis: ConfidenceBasis): ConfidenceScore {
  if (value < 0 || value > 1) {
    throw new RangeError(`ConfidenceScore value must be within [0,1], received ${value}`);
  }
  return { value, basis };
}
