import type {
  CryptoDepositStatusType,
  CryptoTransferType,
  CryptoWithdrawStatusType,
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FiatDepositStatusType,
  FiatWithdrawStatusType,
  IdentifiedDepositStatusType,
  KYCAssessStatusType,
  KYCFlowType,
  KYCRequestStatusType,
  KYCVideoRejectionReasonType,
  KYCVideoStatusType,
  ManualTradeStatusType,
  LegalIdentityStatusType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  OTCMarketStatusType,
  OTCOrderAttemptStatusType,
  OTCProviderInventoryMovementFlowType,
  OTCProviderInventoryMovementType,
  OTCTradeStatusType,
  SeverityType,
  TradeSideType,
  TreasuryBalanceComparisonStatusType,
  UserActivationStatusType,
  CampaignPayoutStatusType,
  CampaignStatusType,
  GiftCodeStatusType,
} from '@/api/generated/api';
import type { ChipProps } from '@mui/material/Chip';

type TChipType = Pick<ChipProps, 'color' | 'label'>;

export const TradeStatusChipMapper: Record<OTCTradeStatusType, TChipType> = {
  INITIAL: { label: 'trade-status.INITIAL', color: 'info' },
  PENDING: { label: 'trade-status.PENDING', color: 'warning' },
  SENT: { label: 'trade-status.SENT', color: 'success' },
  AWAITING_FULFILLMENT: { label: 'trade-status.AWAITING_FULFILLMENT', color: 'secondary' },
  COMPLETED: { label: 'trade-status.COMPLETED', color: 'success' },
  INCOMPLETE: { label: 'trade-status.INCOMPLETE', color: 'error' },
  EXPIRED: { label: 'trade-status.EXPIRED', color: 'default' },
  OPEN: { label: 'trade-status.OPEN', color: 'info' },
  CANCELED: { label: 'trade-status.CANCELED', color: 'default' },
};

export const NotificationStatusChipMapper: Record<
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  TChipType
> = {
  ACTIVE: { label: 'active', color: 'success' },
  INACTIVE: { label: 'not-active', color: 'error' },
};

export const UserActivationStatusChipMapper: Record<UserActivationStatusType, TChipType> = {
  ACTIVE: { label: 'user-status.ACTIVE', color: 'success' },
  INACTIVE: { label: 'user-status.INACTIVE', color: 'warning' },
  BLOCKED: { label: 'user-status.BLOCKED', color: 'error' },
};

export const KycAccessStatusChipMapper: Record<KYCAssessStatusType, TChipType> = {
  APPROVED: { label: 'kyc-assess-type.APPROVED', color: 'success' },
  PENDING: { label: 'kyc-assess-type.PENDING', color: 'warning' },
  REJECTED: { label: 'kyc-assess-type.REJECTED', color: 'error' },
};

export const KycVideoStatusChipMapper: Record<KYCVideoStatusType, TChipType> = {
  CHALLENGE_ISSUED: { label: 'kyc-video-status-type.CHALLENGE_ISSUED', color: 'default' },
  VIDEO_UPLOADED: { label: 'kyc-video-status-type.VIDEO_UPLOADED', color: 'info' },
  PROCESSING: { label: 'kyc-video-status-type.PROCESSING', color: 'info' },
  SUBMIT_ENQUEUED: { label: 'kyc-video-status-type.SUBMIT_ENQUEUED', color: 'warning' },
  APPROVED: { label: 'kyc-video-status-type.APPROVED', color: 'success' },
  REJECTED: { label: 'kyc-video-status-type.REJECTED', color: 'error' },
  FAILED: { label: 'kyc-video-status-type.FAILED', color: 'error' },
};

export const KycVideoRejectionReasonChipMapper: Record<KYCVideoRejectionReasonType, TChipType> = {
  ASR_FAILED: { label: 'kyc-video-rejection-reason-type.ASR_FAILED', color: 'error' },
  FACE_VERIFICATION_FAILED: {
    label: 'kyc-video-rejection-reason-type.FACE_VERIFICATION_FAILED',
    color: 'error',
  },
  LIVENESS_FAILED: { label: 'kyc-video-rejection-reason-type.LIVENESS_FAILED', color: 'error' },
  INVALID_IDENTITY: { label: 'kyc-video-rejection-reason-type.INVALID_IDENTITY', color: 'error' },
  INVALID_SERIAL: { label: 'kyc-video-rejection-reason-type.INVALID_SERIAL', color: 'error' },
  // Not the user's fault — a retry may succeed, so it reads as a warning
  // rather than a hard rejection.
  PROVIDER_UNAVAILABLE: {
    label: 'kyc-video-rejection-reason-type.PROVIDER_UNAVAILABLE',
    color: 'warning',
  },
};

export const FiatWithdrawStatusChipMapper: Record<FiatWithdrawStatusType, TChipType> = {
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

export const DepositStatusChipMapper: Record<FiatDepositStatusType, TChipType> = {
  PENDING: { label: 'deposit-statuses.PENDING', color: 'warning' },
  SUCCESSFUL: { label: 'deposit-statuses.SUCCESSFUL', color: 'success' },
  FAILED: { label: 'deposit-statuses.FAILED', color: 'error' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'deposit-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'deposit-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'deposit-statuses.ADMIN_REJECTED', color: 'error' },
  REVERSED_BY_BANK: { label: 'deposit-statuses.REVERSED_BY_BANK', color: 'info' },
};

export const IdentifiedDepositStatusChipMapper: Record<IdentifiedDepositStatusType, TChipType> = {
  UNASSIGNED: { label: 'identified-deposit-statuses.UNASSIGNED', color: 'default' },
  ASSIGNED: { label: 'identified-deposit-statuses.ASSIGNED', color: 'success' },
  IGNORED: { label: 'identified-deposit-statuses.IGNORED', color: 'error' },
  DUPLICATE: { label: 'identified-deposit-statuses.DUPLICATE', color: 'warning' },
  REVERSED: { label: 'identified-deposit-statuses.REVERSED', color: 'info' },
};

export const CryptoDepositStatusChipMapper: Record<CryptoDepositStatusType, TChipType> = {
  PENDING: { label: 'crypto-deposit-statuses.PENDING', color: 'warning' },
  WAITING_FOR_CONFIRMATION: {
    label: 'crypto-deposit-statuses.WAITING_FOR_CONFIRMATION',
    color: 'warning',
  },
  CONFIRMED: { label: 'crypto-deposit-statuses.CONFIRMED', color: 'info' },
  // The deposit is only the user's once it lands in their account.
  CREDITED: { label: 'crypto-deposit-statuses.CREDITED', color: 'success' },
  FAILED: { label: 'crypto-deposit-statuses.FAILED', color: 'error' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'crypto-deposit-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'crypto-deposit-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'crypto-deposit-statuses.ADMIN_REJECTED', color: 'error' },
};

/**
 * Where the money is headed: a withdraw leaves the platform for a wallet the
 * user owns, an internal transfer never touches the chain, and the last two are
 * the platform moving its own funds around.
 */
export const CryptoTransferTypeChipMapper: Record<CryptoTransferType, TChipType> = {
  WITHDRAW: { label: 'crypto-transfer-types.WITHDRAW', color: 'warning' },
  INTERNAL: { label: 'crypto-transfer-types.INTERNAL', color: 'info' },
  AGGREGATION: { label: 'crypto-transfer-types.AGGREGATION', color: 'default' },
  GAS_TOPUP: { label: 'crypto-transfer-types.GAS_TOPUP', color: 'default' },
};

/**
 * The same transfer type read as the destination it lands in: a withdrawal
 * leaves the platform, everything else stays inside it. Next to a wallet
 * address, that is what the admin is being told.
 */
export const CryptoDestinationWalletChipMapper: Record<CryptoTransferType, TChipType> = {
  WITHDRAW: { label: 'destination-wallet-types.EXTERNAL', color: 'warning' },
  INTERNAL: { label: 'destination-wallet-types.INTERNAL', color: 'success' },
  AGGREGATION: { label: 'destination-wallet-types.INTERNAL', color: 'success' },
  GAS_TOPUP: { label: 'destination-wallet-types.INTERNAL', color: 'success' },
};

export const CryptoWithdrawStatusChipMapper: Record<CryptoWithdrawStatusType, TChipType> = {
  INITIATED: { label: 'crypto-withdraw-statuses.INITIATED', color: 'default' },
  PENDING: { label: 'crypto-withdraw-statuses.PENDING', color: 'warning' },
  WAITING_FOR_ADMIN_APPROVAL: {
    label: 'crypto-withdraw-statuses.WAITING_FOR_ADMIN_APPROVAL',
    color: 'warning',
  },
  ADMIN_APPROVED: { label: 'crypto-withdraw-statuses.ADMIN_APPROVED', color: 'success' },
  ADMIN_REJECTED: { label: 'crypto-withdraw-statuses.ADMIN_REJECTED', color: 'error' },
  CANCELED_BY_USER: { label: 'crypto-withdraw-statuses.CANCELED_BY_USER', color: 'default' },
  // On its way to the chain but not yet mined — done from the panel's side,
  // not yet done from the chain's.
  BROADCASTED: { label: 'crypto-withdraw-statuses.BROADCASTED', color: 'black' },
  CONFIRMED: { label: 'crypto-withdraw-statuses.CONFIRMED', color: 'success' },
  FAILED: { label: 'crypto-withdraw-statuses.FAILED', color: 'error' },
  // The platform's hot wallet cannot cover it — the withdrawal is stuck until
  // an admin funds the wallet or completes the transfer by hand.
  INSUFFICIENT_HOT_BALANCE: {
    label: 'crypto-withdraw-statuses.INSUFFICIENT_HOT_BALANCE',
    color: 'error',
  },
  MANUALLY_COMPLETED: { label: 'crypto-withdraw-statuses.MANUALLY_COMPLETED', color: 'success' },
  REVERSED: { label: 'crypto-withdraw-statuses.REVERSED', color: 'info' },
};

export const BooleanChipMapper: Record<string, TChipType> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'error' },
};

/** How loud an OPS alert is; only the ops catalogue carries one. */
export const SeverityChipMapper: Record<SeverityType, TChipType> = {
  CRITICAL: { label: 'severity-types.CRITICAL', color: 'error' },
  WARNING: { label: 'severity-types.WARNING', color: 'warning' },
  INFO: { label: 'severity-types.INFO', color: 'info' },
};

export const KycStatusChipMapper: Record<KYCRequestStatusType, TChipType> = {
  INITIATED: { label: 'kyc-statuses.INITIATED', color: 'default' },
  PROCESSED: { label: 'kyc-statuses.PROCESSED', color: 'info' },
  ENQUEUED: { label: 'kyc-statuses.ENQUEUED', color: 'primary' },
  FAILED: { label: 'kyc-statuses.FAILED', color: 'error' },
  CANCELED: { label: 'kyc-statuses.CANCELED', color: 'error' },
  PENDING: { label: 'kyc-statuses.PENDING', color: 'warning' },
  APPROVED: { label: 'kyc-statuses.APPROVED', color: 'success' },
};

export const MarketStatusChipMapper: Record<OTCMarketStatusType, TChipType> = {
  ACTIVE: { label: 'market-status.ACTIVE', color: 'success' },
  INACTIVATED_BY_ADMIN: { label: 'market-status.INACTIVATED_BY_ADMIN', color: 'error' },
  INACTIVATED_BY_PLATFORM: { label: 'market-status.INACTIVATED_BY_PLATFORM', color: 'warning' },
};

export const FeatureStatusChipMapper: Record<FeatureDisplayType, TChipType> = {
  DISABLED: { label: 'feature-display-types.DISABLED', color: 'error' },
  HIDDEN: { label: 'feature-display-types.HIDDEN', color: 'default' },
  VISIBLE: { label: 'feature-display-types.VISIBLE', color: 'success' },
};

export const BalanceComparisonStatusChipMapper: Record<
  TreasuryBalanceComparisonStatusType,
  TChipType
> = {
  NEEDS_TOPUP: { label: 'inventory.comparison-status.NEEDS_TOPUP', color: 'error' },
  NEEDS_SELL: { label: 'inventory.comparison-status.NEEDS_SELL', color: 'info' },
  BALANCED: { label: 'inventory.comparison-status.BALANCED', color: 'success' },
};

export const SideChipMapper: Record<TradeSideType, TChipType> = {
  BUY: { label: 'trade-sides.BUY', color: 'success' },
  SELL: { label: 'trade-sides.SELL', color: 'error' },
};

export const InventoryMovementTypeChipMapper: Record<OTCProviderInventoryMovementType, TChipType> =
  {
    TRADE_FILL: { label: 'inventory.movement-types.TRADE_FILL', color: 'default' },
    REBALANCE_TOPUP: { label: 'inventory.movement-types.REBALANCE_TOPUP', color: 'info' },
    REBALANCE_WITHDRAWAL: {
      label: 'inventory.movement-types.REBALANCE_WITHDRAWAL',
      color: 'warning',
    },
    INITIAL_SEED: { label: 'inventory.movement-types.INITIAL_SEED', color: 'default' },
    CORRECTION: { label: 'inventory.movement-types.CORRECTION', color: 'secondary' },
  };

/**
 * What a trade fill stands for. A pass-through is the hedged half of a cross
 * trade: it moves balances but is left out of the user-flow figures, so it reads
 * as a quiet `default` against the user's own trade. Only `TRADE_FILL` rows
 * carry a flow type at all.
 */
export const InventoryMovementFlowTypeChipMapper: Record<
  OTCProviderInventoryMovementFlowType,
  TChipType
> = {
  USER_TRADE: { label: 'inventory.flow-types.USER_TRADE', color: 'primary' },
  PASS_THROUGH: { label: 'inventory.flow-types.PASS_THROUGH', color: 'default' },
};

export const AttemptStatusChipMapper: Record<OTCOrderAttemptStatusType, TChipType> = {
  INITIAL: { label: 'attempt-status.INITIAL', color: 'info' },
  PENDING: { label: 'attempt-status.PENDING', color: 'warning' },
  SENT: { label: 'attempt-status.SENT', color: 'warning' },
  FULL_FILLED: { label: 'attempt-status.FULL_FILLED', color: 'success' },
  INCOMPLETE: { label: 'attempt-status.INCOMPLETE', color: 'error' },
  FAILED: { label: 'attempt-status.FAILED', color: 'error' },
  CANCELED: { label: 'attempt-status.CANCELED', color: 'default' },
};

// Independent content flags (rendered conditionally, not an enum lookup).
export const ContentFlagChipMapper = {
  published: { label: 'content.is-published', color: 'success' },
  featured: { label: 'content.is-featured', color: 'warning' },
  deleted: { label: 'content.deleted', color: 'error' },
} satisfies Record<string, TChipType>;

export const FeatureBadgeVariantsChipMapper: Record<FeatureBadgeVariantType, TChipType> = {
  DEFAULT: { label: 'feature-badge-variants.DEFAULT', color: 'default' },
  PRIMARY: { label: 'feature-badge-variants.PRIMARY', color: 'primary' },
  SECONDARY: { label: 'feature-badge-variants.SECONDARY', color: 'secondary' },
  SUCCESS: { label: 'feature-badge-variants.SUCCESS', color: 'success' },
  WARNING: { label: 'feature-badge-variants.WARNING', color: 'warning' },
  DANGER: { label: 'feature-badge-variants.DANGER', color: 'error' },
  INFO: { label: 'feature-badge-variants.INFO', color: 'info' },
};

export const LegalIdentityStatusChipMapper: Record<LegalIdentityStatusType, TChipType> = {
  WAITING_FOR_ADMIN_CALL: {
    label: 'legal-identity-statuses.WAITING_FOR_ADMIN_CALL',
    color: 'warning',
  },
  PROOF_UPLOAD_REQUIRED: {
    label: 'legal-identity-statuses.PROOF_UPLOAD_REQUIRED',
    color: 'default',
  },
  UNDER_REVIEW: { label: 'legal-identity-statuses.UNDER_REVIEW', color: 'info' },
  ACTIVE: { label: 'legal-identity-statuses.ACTIVE', color: 'success' },
  REJECTED: { label: 'legal-identity-statuses.REJECTED', color: 'error' },
  SUSPENDED: { label: 'legal-identity-statuses.SUSPENDED', color: 'secondary' },
};

export const KycFlowTypeChipMapper: Record<KYCFlowType, TChipType> = {
  MANUAL: { label: 'kyc-flow-types.MANUAL', color: 'info' },
  SMART: { label: 'kyc-flow-types.SMART', color: 'secondary' },
};

export const CampaignStatusChipMapper: Record<CampaignStatusType, TChipType> = {
  ACTIVE: { label: 'gift.statuses.ACTIVE', color: 'success' },
  INACTIVE: { label: 'gift.statuses.INACTIVE', color: 'default' },
};

export const GiftCodeStatusChipMapper: Record<GiftCodeStatusType, TChipType> = {
  ACTIVE: { label: 'gift.statuses.ACTIVE', color: 'success' },
  INACTIVE: { label: 'gift.statuses.INACTIVE', color: 'default' },
};

export const ManualTradeStatusChipMapper: Record<ManualTradeStatusType, TChipType> = {
  SUCCESSFUL: { label: 'manual-trade-statuses.SUCCESSFUL', color: 'success' },
  PENDING_PAYMENT: { label: 'manual-trade-statuses.PENDING_PAYMENT', color: 'warning' },
  FAILED: { label: 'manual-trade-statuses.FAILED', color: 'error' },
  CANCELLED: { label: 'manual-trade-statuses.CANCELLED', color: 'default' },
};

// A payout is either paid or taken back — a reversal leaves the row in place, so
// the status is the only thing separating money the user kept from money undone.
export const CampaignPayoutStatusChipMapper: Record<CampaignPayoutStatusType, TChipType> = {
  COMPLETED: { label: 'gift.payout-statuses.COMPLETED', color: 'success' },
  REVERSED: { label: 'gift.payout-statuses.REVERSED', color: 'error' },
};
