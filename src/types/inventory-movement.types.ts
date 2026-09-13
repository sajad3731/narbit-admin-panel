// Inventory enums the generated api has no enum for. Each is the single source of
// truth for its values — the const object drives chip configs
// (src/constants/chips.ts) and the type is derived from it. Mirrors the
// generated-api enum style; movement and enforcement types come from the api.

/** A pair's health. The dashboard DTO types `state` as a plain string. */
export const InventoryState = {
  OK: 'OK',
  WARN: 'WARN',
  ALERT: 'ALERT',
  NEGATIVE: 'NEGATIVE',
  UNTRACKED: 'UNTRACKED',
} as const;

export type InventoryState = (typeof InventoryState)[keyof typeof InventoryState];

export const INVENTORY_STATE_PRIORITY: Record<InventoryState, number> = {
  NEGATIVE: 0,
  ALERT: 1,
  WARN: 2,
  OK: 3,
  UNTRACKED: 4,
};

/**
 * What a pair needs to get back to its desired balance. Worked out on the page
 * from its state and the sign of its delta — the api does not send it.
 */
export const InventoryNeed = {
  SUPPLY: 'SUPPLY',
  SALE: 'SALE',
  BALANCED: 'BALANCED',
} as const;

export type InventoryNeed = (typeof InventoryNeed)[keyof typeof InventoryNeed];
