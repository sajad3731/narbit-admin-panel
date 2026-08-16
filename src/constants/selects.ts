import type { KYCLevelType } from '@/api/generated/api';
import {
  CategoryType,
  CryptoDepositStatusType,
  CryptoWithdrawStatusType,
  DepositType,
  FeatureBadgeVariantType,
  FeatureDisplayType,
  FiatDepositStatusType,
  FiatProviderType,
  FiatTransferType,
  FiatWithdrawStatusType,
  KYCAssessStatusType,
  KYCFlowType,
  KYCVideoStatusType,
  LegalDocumentType,
  LegalIdentityStatusType,
  ManualTradeStatusType,
  NetworkCurrencyType,
  NetworkType,
  NotificationType,
  OTCMarketStatusType,
  OTCTradeStatusType,
  StrategyType,
  TradeSideType,
  TransferMethodType,
  UserActivationStatusType,
  VirtualMachineType,
} from '@/api/generated/api';
import { InventoryEnforcementMode, InventoryMovementType } from '@/types/inventory-movement.types';
import {
  GiftActionType,
  GiftAudienceType,
  GiftCodeStatus,
  GiftCodeType,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';

/**
 * Builds `{ value, label }` select options from a generated-api enum const.
 *
 * The translation key for each option is `${prefix}.${ENUM_VALUE}` (e.g.
 * `deposit-statuses.PENDING`), so adding a member to the enum surfaces it here
 * automatically — only the i18n key needs to be added.
 *
 * Use this for selects that should always mirror the full enum. For curated
 * subsets (see USER_LEVEL) or values that have no matching enum (see
 * NOTIFICATION_SHOULD_PERSIST, BANNER_STATUS), keep a hand-written array.
 */
const enumToOptions = <T extends string>(
  enumObj: Record<string, T>,
  prefix: string
): { value: T; label: string }[] =>
  Object.values(enumObj).map((value) => ({
    value,
    label: `${prefix}.${value}`,
  }));

export const USER_LEVEL: {
  value: KYCLevelType;
  label: string;
}[] = [
  { value: 'BASIC', label: 'kyc-level.BASIC' },
  { value: 'ONE', label: 'kyc-level.ONE' },
  { value: 'TWO', label: 'kyc-level.TWO' },
  { value: 'LEGAL', label: 'kyc-level.LEGAL' },
];

export const ACCOUNT_STATUS = enumToOptions(UserActivationStatusType, 'user-status');

export const KYC_ACCESS_STATUS = enumToOptions(KYCAssessStatusType, 'kyc-assess-type');

// Custom: no matching enum in the generated api.
export const ACTIVATION_STATUS: {
  value: Exclude<'ACTIVE' | 'INACTIVE', null | undefined>;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'active' },
  { value: 'INACTIVE', label: 'not-active' },
];

export const NOTIFICATION_TYPE = enumToOptions(NotificationType, 'notification-types');

export const FEATURE_DISPLAY_TYPE = enumToOptions(FeatureDisplayType, 'feature-display-types');
export const FEATURE_BADGE_VARIANT = enumToOptions(
  FeatureBadgeVariantType,
  'feature-badge-variants'
);

// Custom: no matching enum in the generated api.
export const BANNER_STATUS: {
  value: 'enable' | 'disable' | 'all';
  label: string;
}[] = [
  { value: 'all', label: 'all' },
  { value: 'enable', label: 'active' },
  { value: 'disable', label: 'not-active' },
];

export const NOTIFICATION_CATEGORY = enumToOptions(CategoryType, 'notification-categories');

export const DEPOSIT_STATUS = enumToOptions(FiatDepositStatusType, 'deposit-statuses');

export const WITHDRAW_STATUS = enumToOptions(FiatWithdrawStatusType, 'withdraw-statuses');

export const CRYPTO_DEPOSIT_STATUS = enumToOptions(
  CryptoDepositStatusType,
  'crypto-deposit-statuses'
);

export const CRYPTO_WITHDRAW_STATUS = enumToOptions(
  CryptoWithdrawStatusType,
  'crypto-withdraw-statuses'
);

export const DEPOSIT_TYPE = enumToOptions(DepositType, 'deposit-types');

export const TRADE_STATUS = enumToOptions(OTCTradeStatusType, 'trade-status');

export const MARKET_CONFIGS_STATUS = enumToOptions(OTCMarketStatusType, 'market-status');

export const INVENTORY_MOVEMENT = enumToOptions(InventoryMovementType, 'inventory.movement-types');

export const ENFORCEMENT_MODE = enumToOptions(
  InventoryEnforcementMode,
  'inventory.enforcement-modes'
);

export const TRADE_SIDE = enumToOptions(TradeSideType, 'trade-sides');

export const TRADE_STRATEGY = enumToOptions(StrategyType, 'strategy-type');

export const FEATURE_BADGES_VARIANTS = enumToOptions(
  FeatureBadgeVariantType,
  'feature-badge-variants'
);

export const FIAT_PROVIDER_TYPE = enumToOptions(FiatProviderType, 'fiat-provider-types');

export const FIAT_TRANSFER_TYPE = enumToOptions(FiatTransferType, 'fiat-transfer-types');

export const TRANSFER_METHOD_TYPE = enumToOptions(TransferMethodType, 'transfer-method-types');

export const CONTENT_PUBLISHED_STATUS: {
  value: 'true' | 'false';
  label: string;
}[] = [
  { value: 'true', label: 'content.published' },
  { value: 'false', label: 'content.draft' },
];

// LegalIdentityStatusChipMapper;
export const LEGAL_IDENTITY_STATUS = enumToOptions(
  LegalIdentityStatusType,
  'legal-identity-statuses'
);

/**
 * Every document a legal identity has to provide, in the order the KYB
 * documents dialog lists them. Driving the dialog off the enum (rather than a
 * hand-written array) means a new document type shows up as a new upload row on
 * its own — only the `legal-document-types.*` label has to be added.
 */
export const LEGAL_DOCUMENT_TYPE = enumToOptions(LegalDocumentType, 'legal-document-types');

export const KYC_FLOW_TYPE = enumToOptions(KYCFlowType, 'kyc-flow-types');

export const KYC_VIDEO_STATUS = enumToOptions(KYCVideoStatusType, 'kyc-video-status-type');

export const VIRTUAL_MACHINE_TYPE = enumToOptions(
  VirtualMachineType,
  'network-currencies.virtual-machine-types'
);

export const NETWORK_TYPE = enumToOptions(NetworkType, 'network-currencies.network-types');

export const NETWORK_CURRENCY_TYPE = enumToOptions(
  NetworkCurrencyType,
  'network-currencies.network-currency-types'
);

export const MANUAL_VERIFIED_CRYPTO_WITHDRAW_REQUEST: {
  value: 'true' | 'false';
  label: string;
}[] = [
  { value: 'true', label: 'manual' },
  { value: 'false', label: 'by-system' },
];

export const MANUAL_TRADE_STATUS = enumToOptions(ManualTradeStatusType, 'manual-trade-statuses');

export const GIFT_CODE_TYPE = enumToOptions(GiftCodeType, 'gift.code-types');

export const GIFT_CODE_STATUS = enumToOptions(GiftCodeStatus, 'gift.statuses');

export const GIFT_AUDIENCE = enumToOptions(GiftAudienceType, 'gift.audiences');

/** Second-level audience selects — which one is shown depends on GIFT_AUDIENCE. */
export const GIFT_NEW_USER_SCOPE = enumToOptions(GiftNewUserScope, 'gift.audience-scopes');

export const GIFT_EXISTING_USER_SCOPE = enumToOptions(
  GiftExistingUserScope,
  'gift.audience-scopes'
);

export const GIFT_ACTION = enumToOptions(GiftActionType, 'gift.actions');
