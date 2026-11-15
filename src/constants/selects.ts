import type { KYCLevelType } from '@/api/generated/api';
import {
  CategoryType,
  CryptoDepositStatusType,
  CryptoWithdrawStatusType,
  DepositType,
  EmailVariantType,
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
  OTCOrderType,
  OTCTradeStatusType,
  StrategyType,
  TradeSideType,
  TransferMethodType,
  UserActivationStatusType,
  VirtualMachineType,
  CampaignActionType,
  CampaignPayoutStatusType,
  CampaignStatusType,
  GiftCodeStatusType,
  GiftCodeVariantType,
  OTCProviderInventoryEnforcementMode,
  ParticipatorType,
} from '@/api/generated/api';
import {
  GiftAudienceGroup,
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
  { value: 'VIP', label: 'kyc-level.VIP' },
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

export const OTC_ORDER_TYPE = enumToOptions(OTCOrderType, 'otc-order-types');

export const MARKET_CONFIGS_STATUS = enumToOptions(OTCMarketStatusType, 'market-status');

export const ENFORCEMENT_MODE = enumToOptions(
  OTCProviderInventoryEnforcementMode,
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

/** «نوع کد» — a social campaign is the one that carries an equivalent code. */
export const GIFT_CODE_VARIANT = enumToOptions(GiftCodeVariantType, 'gift.variant-types');

export const GIFT_CAMPAIGN_STATUS = enumToOptions(CampaignStatusType, 'gift.statuses');

export const GIFT_PAYOUT_STATUS = enumToOptions(CampaignPayoutStatusType, 'gift.payout-statuses');

/** The status of the code itself, which a static campaign can be edited to flip. */
export const GIFT_CODE_STATUS = enumToOptions(GiftCodeStatusType, 'gift.statuses');

export const GIFT_ACTION = enumToOptions(CampaignActionType, 'gift.actions');

/**
 * Which leg of the campaign event a payout belongs to — the referrer's, the
 * referee's, or the user's own.
 */
export const CAMPAIGN_PARTICIPATOR = enumToOptions(ParticipatorType, 'campaign.participator-types');

/**
 * The audience selects of the create form. The API takes one flat
 * `CampaignAudienceType`; these three drive the two-step question the design
 * asks, and `toCampaignAudienceType` folds the answer back down.
 */
export const GIFT_AUDIENCE_GROUP = enumToOptions(GiftAudienceGroup, 'gift.audience-groups');

export const GIFT_NEW_USER_SCOPE = enumToOptions(GiftNewUserScope, 'gift.audience-scopes');

export const GIFT_EXISTING_USER_SCOPE = enumToOptions(
  GiftExistingUserScope,
  'gift.audience-scopes'
);

/**
 * Curated, not the whole enum: `NotificationType` carries all 104 system events,
 * and only the gift-code announcement can be attached to a campaign.
 */
export const GIFT_NOTIFICATION_TYPE: { value: NotificationType; label: string }[] = [
  { value: 'GIFT_CODE', label: 'notification-types.GIFT_CODE' },
];

// ----------------------------------------------------------------------
// Manual transfers — the credit an admin sends straight to users' accounts.

/**
 * Curated, not the whole enum — same reason as `GIFT_NOTIFICATION_TYPE`: only
 * these two announcements make sense on money an admin sends by hand.
 */
export const MANUAL_TRANSFER_NOTIFICATION_TYPE: { value: NotificationType; label: string }[] = [
  { value: 'MANUAL_TRANSFER', label: 'notification-types.MANUAL_TRANSFER' },
  { value: 'CAMPAIGN_REWARD_RECEIVED', label: 'notification-types.CAMPAIGN_REWARD_RECEIVED' },
];

// ----------------------------------------------------------------------
// Email templates — the hero illustration each one carries.

/**
 * The fifteen published heroes, one per email template
 * (docs/email-notification-templates.md §4, §8a).
 *
 * The value is the short path the email shell resolves against the backend's
 * single `assets_base_url` (docs/email/cdn/README.md §1), not a full URL — so
 * moving host later is one backend value rather than fifteen config edits. The
 * set is fixed: the illustrations are exported per template. A path outside it
 * still resolves against the base URL — a 404 there is a broken image, not the
 * flat fallback, which only an EMPTY `hero_url` gets. A stored value outside the
 * set (a versioned re-export) is offered as an extra option by the form.
 */
export const EMAIL_HERO: { value: string; label: string }[] = [
  { value: 'hero/hero-deposit-success.png', label: 'email-hero.deposit-success' },
  { value: 'hero/hero-deposit-failed.png', label: 'email-hero.deposit-failed' },
  { value: 'hero/hero-withdraw-success.png', label: 'email-hero.withdraw-success' },
  { value: 'hero/hero-withdraw-failed.png', label: 'email-hero.withdraw-failed' },
  { value: 'hero/hero-login-success.png', label: 'email-hero.login-success' },
  { value: 'hero/hero-login-failed.png', label: 'email-hero.login-failed' },
  { value: 'hero/hero-kyc-approved.png', label: 'email-hero.kyc-approved' },
  { value: 'hero/hero-kyc-rejected.png', label: 'email-hero.kyc-rejected' },
  { value: 'hero/hero-2fa-enabled.png', label: 'email-hero.2fa-enabled' },
  { value: 'hero/hero-password-changed.png', label: 'email-hero.password-changed' },
  { value: 'hero/hero-trade-success.png', label: 'email-hero.trade-success' },
  { value: 'hero/hero-email-verified.png', label: 'email-hero.email-verified' },
  { value: 'hero/hero-bank-added.png', label: 'email-hero.bank-added' },
  { value: 'hero/hero-bank-removed.png', label: 'email-hero.bank-removed' },
  { value: 'hero/hero-otp.png', label: 'email-hero.otp' },
];

/**
 * The badge an email's hero illustration carries — authoring metadata, nothing
 * more (docs/email-notification-templates.md §5.4.1).
 *
 * It picks no illustration and no colour: the badge is baked into the hero JPG
 * and the gradient is brand orange in every variant, so two templates differing
 * only here render byte-identical HTML. `hero_url` above chooses the artwork.
 */
export const EMAIL_VARIANT = enumToOptions(EmailVariantType, 'email-variants');
