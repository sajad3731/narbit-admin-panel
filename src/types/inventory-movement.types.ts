// Inventory enums. Each is the single source of truth for its values — the
// const object drives chip configs (src/constants/chips.ts), select options
// (src/constants/selects.ts) and schema validation, and the type is derived
// from it. Mirrors the generated-api enum style.

export const InventoryMovementType = {
  TRADE_FILL: 'TRADE_FILL',
  REBALANCE_TOPUP: 'REBALANCE_TOPUP',
  REBALANCE_WITHDRAWAL: 'REBALANCE_WITHDRAWAL',
  INITIAL_SEED: 'INITIAL_SEED',
  CORRECTION: 'CORRECTION',
} as const;

export type InventoryMovementType =
  (typeof InventoryMovementType)[keyof typeof InventoryMovementType];

export const InventoryEnforcementMode = {
  ALERT_ONLY: 'ALERT_ONLY',
  BLOCK_ON_EMPTY: 'BLOCK_ON_EMPTY',
} as const;

export type InventoryEnforcementMode =
  (typeof InventoryEnforcementMode)[keyof typeof InventoryEnforcementMode];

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
