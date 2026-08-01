export type RosterPosition = 'C' | 'LW' | 'RW' | 'D' | 'G' | 'UTIL' | 'BN' | 'IR';

export interface RosterSlotRule {
  readonly position: RosterPosition;
  readonly count: number;
  readonly isBench: boolean;
  readonly isInjuredReserve: boolean;
}

export interface RosterConfiguration {
  readonly slots: readonly RosterSlotRule[];
}

export function totalActiveSlots(config: RosterConfiguration): number {
  return config.slots
    .filter((slot) => !slot.isBench && !slot.isInjuredReserve)
    .reduce((sum, slot) => sum + slot.count, 0);
}
