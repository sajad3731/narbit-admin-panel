import type { ChipProps } from '@mui/material/Chip';
import type {
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FiatDepositStatusType,
  FiatWithdrawStatusType,
  KYCAssessStatusType,
  KYCRequestStatusType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  OTCMarketStatusType,
  OTCOrderAttemptStatusType,
  OTCTradeStatusType,
  TradeSideType,
  UserActivationStatusType,
} from 'src/api/generated/api';
import type {
  InventoryEnforcementMode,
  InventoryMovementType,
  InventoryState,
} from 'src/types/inventory-movement.types';

export const TradeStatusChipMapper: Record<
  OTCTradeStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIAL: { label: 'trade-status.INITIAL', color: 'info' },
  PENDING: { label: 'trade-status.PENDING', color: 'warning' },
  SENT: { label: 'trade-status.SENT', color: 'success' },
  AWAITING_FULFILLMENT: { label: 'trade-status.AWAITING_FULFILLMENT', color: 'secondary' },
  COMPLETED: { label: 'trade-status.COMPLETED', color: 'success' },
  INCOMPLETE: { label: 'trade-status.INCOMPLETE', color: 'error' },
  EXPIRED: { label: 'trade-status.EXPIRED', color: 'default' },
};

export const NotificationStatusChipMapper: Record<
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ACTIVE: { label: 'active', color: 'success' },
  INACTIVE: { label: 'not-active', color: 'error' },
};

export const UserActivationStatusChipMapper: Record<
  UserActivationStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ACTIVE: { label: 'user-status.ACTIVE', color: 'success' },
  INACTIVE: { label: 'user-status.INACTIVE', color: 'warning' },
  BLOCKED: { label: 'user-status.BLOCKED', color: 'error' },
};

export const KycAccessStatusChipMapper: Record<
  KYCAssessStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  APPROVED: { label: 'kyc-assess-type.APPROVED', color: 'success' },
  PENDING: { label: 'kyc-assess-type.PENDING', color: 'warning' },
  REJECTED: { label: 'kyc-assess-type.REJECTED', color: 'error' },
};

export const FiatWithdrawStatusChipMapper: Record<
  FiatWithdrawStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIATED: { label: 'withdraw-statuses.INITIATED', color: 'default' },
  PENDING: { label: 'withdraw-statuses.PENDING', color: 'warning' },
  SENT: { label: 'withdraw-statuses.SENT', color: 'black' },
  SUCCESSFUL: { label: 'withdraw-statuses.SUCCESSFUL', color: 'success' },
  FAILED: { label: 'withdraw-statuses.FAILED', color: 'error' },
  REVERSED: { label: 'withdraw-statuses.REVERSED', color: 'info' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'withdraw-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'withdraw-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'withdraw-statuses.ADMIN_REJECTED', color: 'error' },
};

export const DepositStatusChipMapper: Record<
  FiatDepositStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  PENDING: { label: 'deposit-statuses.PENDING', color: 'warning' },
  SUCCESSFUL: { label: 'deposit-statuses.SUCCESSFUL', color: 'success' },
  FAILED: { label: 'deposit-statuses.FAILED', color: 'error' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'deposit-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'deposit-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'deposit-statuses.ADMIN_REJECTED', color: 'error' },
};

export const BooleanChipMapper: Record<string, Pick<ChipProps, 'color' | 'label'>> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'error' },
};

export const KycStatusChipMapper: Record<
  KYCRequestStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIATED: { label: 'kyc-statuses.INITIATED', color: 'default' },
  PROCESSED: { label: 'kyc-statuses.PROCESSED', color: 'info' },
  ENQUEUED: { label: 'kyc-statuses.ENQUEUED', color: 'primary' },
  FAILED: { label: 'kyc-statuses.FAILED', color: 'error' },
  CANCELED: { label: 'kyc-statuses.CANCELED', color: 'error' },
  PENDING: { label: 'kyc-statuses.PENDING', color: 'warning' },
  APPROVED: { label: 'kyc-statuses.APPROVED', color: 'success' },
};

export const MarketStatusChipMapper: Record<
  OTCMarketStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ACTIVE: { label: 'market-status.ACTIVE', color: 'success' },
  INACTIVATED_BY_ADMIN: { label: 'market-status.INACTIVATED_BY_ADMIN', color: 'error' },
  INACTIVATED_BY_PLATFORM: { label: 'market-status.INACTIVATED_BY_PLATFORM', color: 'warning' },
};

export const FeatureStatusChipMapper: Record<
  FeatureDisplayType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  DISABLED: { label: 'feature-display-types.DISABLED', color: 'error' },
  HIDDEN: { label: 'feature-display-types.HIDDEN', color: 'default' },
  VISIBLE: { label: 'feature-display-types.VISIBLE', color: 'success' },
};

export const MovementTypeChipMapper: Record<
  InventoryMovementType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  TRADE_FILL: { label: 'inventory.movement-types.TRADE_FILL', color: 'info' },
  REBALANCE_TOPUP: { label: 'inventory.movement-types.REBALANCE_TOPUP', color: 'success' },
  REBALANCE_WITHDRAWAL: {
    label: 'inventory.movement-types.REBALANCE_WITHDRAWAL',
    color: 'warning',
  },
  INITIAL_SEED: { label: 'inventory.movement-types.INITIAL_SEED', color: 'secondary' },
  CORRECTION: { label: 'inventory.movement-types.CORRECTION', color: 'default' },
};

export const InventoryStateChipMapper: Record<
  Partial<InventoryState>,
  Pick<ChipProps, 'color' | 'label'>
> = {
  OK: { label: 'inventory.states.OK', color: 'default' },
  WARN: { label: 'inventory.states.WARN', color: 'warning' },
  ALERT: { label: 'inventory.states.ALERT', color: 'error' },
  NEGATIVE: { label: 'inventory.states.NEGATIVE', color: 'error' },
  UNTRACKED: { label: 'inventory.states.OK', color: 'default' },
};

export const EnforcementModeChipMapper: Record<
  InventoryEnforcementMode,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ALERT_ONLY: { label: 'inventory.enforcement-modes.ALERT_ONLY', color: 'default' },
  BLOCK_ON_EMPTY: { label: 'inventory.enforcement-modes.BLOCK_ON_EMPTY', color: 'error' },
};

export const TrackMovementsChipMapper: Record<
  'true' | 'false',
  Pick<ChipProps, 'color' | 'label'>
> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'default' },
};

export const SideChipMapper: Record<TradeSideType, Pick<ChipProps, 'color' | 'label'>> = {
  BUY: { label: 'trade-sides.BUY', color: 'success' },
  SELL: { label: 'trade-sides.SELL', color: 'error' },
};

export const AttemptStatusChipMapper: Record<
  OTCOrderAttemptStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIAL: { label: 'attempt-status.INITIAL', color: 'info' },
  PENDING: { label: 'attempt-status.PENDING', color: 'warning' },
  SENT: { label: 'attempt-status.SENT', color: 'warning' },
  FULL_FILLED: { label: 'attempt-status.FULL_FILLED', color: 'success' },
  INCOMPLETE: { label: 'attempt-status.INCOMPLETE', color: 'error' },
  FAILED: { label: 'attempt-status.FAILED', color: 'error' },
  CANCELED: { label: 'attempt-status.CANCELED', color: 'default' },
};

// Independent content flags (rendered conditionally, not an enum lookup).
export const ContentFlagChip = {
  published: { label: 'content.is-published', color: 'success' },
  featured: { label: 'content.is-featured', color: 'warning' },
  deleted: { label: 'content.deleted', color: 'error' },
} satisfies Record<string, Pick<ChipProps, 'color' | 'label'>>;

export const FeatureBadgeVariants: Record<
  FeatureBadgeVariantType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  DEFAULT: { label: 'feature-badge-variants.DEFAULT', color: 'default' },
  PRIMARY: { label: 'feature-badge-variants.PRIMARY', color: 'primary' },
  SECONDARY: { label: 'feature-badge-variants.SECONDARY', color: 'secondary' },
  SUCCESS: { label: 'feature-badge-variants.SUCCESS', color: 'success' },
  WARNING: { label: 'feature-badge-variants.WARNING', color: 'warning' },
  DANGER: { label: 'feature-badge-variants.DANGER', color: 'error' },
  INFO: { label: 'feature-badge-variants.INFO', color: 'info' },
};
