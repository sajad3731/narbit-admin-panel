export type InventoryMovementType =
  | 'TRADE_FILL'
  | 'REBALANCE_TOPUP'
  | 'REBALANCE_WITHDRAWAL'
  | 'INITIAL_SEED'
  | 'CORRECTION';

export type InventoryEnforcementMode = 'ALERT_ONLY' | 'BLOCK_ON_EMPTY';

export type InventoryState = 'OK' | 'WARN' | 'ALERT' | 'NEGATIVE';

export const InventoryMovementType: Record<InventoryMovementType, InventoryMovementType> = {
  TRADE_FILL: 'TRADE_FILL',
  REBALANCE_TOPUP: 'REBALANCE_TOPUP',
  REBALANCE_WITHDRAWAL: 'REBALANCE_WITHDRAWAL',
  INITIAL_SEED: 'INITIAL_SEED',
  CORRECTION: 'CORRECTION',
};

export const INVENTORY_ENFORCEMENT_MODES: InventoryEnforcementMode[] = [
  'ALERT_ONLY',
  'BLOCK_ON_EMPTY',
];

export const INVENTORY_STATE_PRIORITY: Record<InventoryState, number> = {
  NEGATIVE: 0,
  ALERT: 1,
  WARN: 2,
  OK: 3,
};
