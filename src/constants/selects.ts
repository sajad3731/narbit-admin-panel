import type {
  CategoryType,
  DepositType,
  FeatureBadgeType,
  FeatureDisplayType,
  FiatDepositStatusType,
  FiatWithdrawStatusType,
  KYCAssessStatusType,
  KYCLevelType,
  NotificationType,
  OTCMarketStatusType,
  OTCTradeStatusType,
  UserActivationStatusType,
} from 'src/api/generated/api';
import type { MappedSearchNotificationConfigsInput } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

export const USER_LEVEL: {
  value: KYCLevelType;
  label: string;
}[] = [
  { value: 'BASIC', label: 'kyc-level.basic' },
  { value: 'ONE', label: 'kyc-level.one' },
  { value: 'TWO', label: 'kyc-level.two' },
];

export const ACCOUNT_STATUS: {
  value: UserActivationStatusType;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'user-status.active' },
  { value: 'INACTIVE', label: 'user-status.inactive' },
  { value: 'BLOCKED', label: 'user-status.blocked' },
];

export const KYC_ACCESS_STATUS: {
  value: KYCAssessStatusType;
  label: string;
}[] = [
  { value: 'PENDING', label: 'kyc-assess-type.pending' },
  { value: 'APPROVED', label: 'kyc-assess-type.approved' },
  { value: 'REJECTED', label: 'kyc-assess-type.rejected' },
];

export const NOTIFICATION_SHOULD_PERSIST: {
  value: Exclude<MappedSearchNotificationConfigsInput['shouldPersist'], null | undefined>;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'active' },
  { value: 'INACTIVE', label: 'not-active' },
];

export const NOTIFICATION_TYPE: {
  value: NotificationType;
  label: string;
}[] = [
  { value: 'REGISTER', label: 'notification-types.REGISTER' },
  {
    value: 'ALREADY_REGISTERED_REDIRECT_TO_LOGIN',
    label: 'notification-types.ALREADY_REGISTERED_REDIRECT_TO_LOGIN',
  },
  { value: 'USER_NOT_REGISTERED', label: 'notification-types.USER_NOT_REGISTERED' },
  { value: 'LOGIN_SUCCESS', label: 'notification-types.LOGIN_SUCCESS' },
  { value: 'LOGIN_FROM_NEW_DEVICE', label: 'notification-types.LOGIN_FROM_NEW_DEVICE' },
  { value: 'LOGIN_2FA_REQUIRED', label: 'notification-types.LOGIN_2FA_REQUIRED' },
  { value: 'FORGET_PASSWORD', label: 'notification-types.FORGET_PASSWORD' },
  { value: 'VERIFY_FORGOT_PASSWORD', label: 'notification-types.VERIFY_FORGOT_PASSWORD' },
  { value: 'CHANGE_PASSWORD_REQUESTED', label: 'notification-types.CHANGE_PASSWORD_REQUESTED' },
  { value: 'CONFIRM_CHANGE_PASSWORD', label: 'notification-types.CONFIRM_CHANGE_PASSWORD' },
  { value: 'TWO_FA_ENABLED', label: 'notification-types.TWO_FA_ENABLED' },
  { value: 'TWO_FA_DISABLED', label: 'notification-types.TWO_FA_DISABLED' },
  { value: 'SESSION_INVALIDATED', label: 'notification-types.SESSION_INVALIDATED' },
  { value: 'ANTI_FRAUD_FREEZE', label: 'notification-types.ANTI_FRAUD_FREEZE' },
  { value: 'ANTI_FRAUD_UNFREEZE', label: 'notification-types.ANTI_FRAUD_UNFREEZE' },
  { value: 'RESTRICTION_APPLIED', label: 'notification-types.RESTRICTION_APPLIED' },
  { value: 'RESTRICTION_LIFTED', label: 'notification-types.RESTRICTION_LIFTED' },
  { value: 'KYC_LEVEL1_APPROVED', label: 'notification-types.KYC_LEVEL1_APPROVED' },
  { value: 'KYC_LEVEL1_REJECTED', label: 'notification-types.KYC_LEVEL1_REJECTED' },
  { value: 'KYC_LEVEL2_APPROVED', label: 'notification-types.KYC_LEVEL2_APPROVED' },
  { value: 'KYC_LEVEL2_REJECTED', label: 'notification-types.KYC_LEVEL2_REJECTED' },
  { value: 'CHANGE_PHONE_REQUESTED', label: 'notification-types.CHANGE_PHONE_REQUESTED' },
  { value: 'CHANGE_PHONE_VERIFIED', label: 'notification-types.CHANGE_PHONE_VERIFIED' },
  { value: 'CHANGE_EMAIL_REQUESTED', label: 'notification-types.CHANGE_EMAIL_REQUESTED' },
  { value: 'CHANGE_EMAIL_VERIFIED', label: 'notification-types.CHANGE_EMAIL_VERIFIED' },
  { value: 'BANK_CARD_ADDED', label: 'notification-types.BANK_CARD_ADDED' },
  { value: 'BANK_CARD_REJECTED', label: 'notification-types.BANK_CARD_REJECTED' },
  { value: 'BANK_ACCOUNT_ADDED', label: 'notification-types.BANK_ACCOUNT_ADDED' },
  { value: 'BANK_ACCOUNT_REJECTED', label: 'notification-types.BANK_ACCOUNT_REJECTED' },
  { value: 'DEVICE_ADDED', label: 'notification-types.DEVICE_ADDED' },
  { value: 'OTC_TRADE_CREATED', label: 'notification-types.OTC_TRADE_CREATED' },
  { value: 'OTC_TRADE_COMPLETED', label: 'notification-types.OTC_TRADE_COMPLETED' },
  {
    value: 'OTC_TRADE_AWAITING_FULFILLMENT',
    label: 'notification-types.OTC_TRADE_AWAITING_FULFILLMENT',
  },
  { value: 'OTC_TRADE_INCOMPLETE', label: 'notification-types.OTC_TRADE_INCOMPLETE' },
  { value: 'FIAT_DEPOSIT_SUBMITTED', label: 'notification-types.FIAT_DEPOSIT_SUBMITTED' },
  { value: 'FIAT_DEPOSIT_CONFIRMED', label: 'notification-types.FIAT_DEPOSIT_CONFIRMED' },
  { value: 'FIAT_DEPOSIT_REJECTED', label: 'notification-types.FIAT_DEPOSIT_REJECTED' },
  { value: 'FIAT_DEPOSIT_FAILED', label: 'notification-types.FIAT_DEPOSIT_FAILED' },
  { value: 'FIAT_WITHDRAW_REQUESTED', label: 'notification-types.FIAT_WITHDRAW_REQUESTED' },
  {
    value: 'FIAT_WITHDRAW_PENDING_APPROVAL',
    label: 'notification-types.FIAT_WITHDRAW_PENDING_APPROVAL',
  },
  { value: 'FIAT_WITHDRAW_APPROVED', label: 'notification-types.FIAT_WITHDRAW_APPROVED' },
  { value: 'FIAT_WITHDRAW_SENT', label: 'notification-types.FIAT_WITHDRAW_SENT' },
  { value: 'FIAT_WITHDRAW_SUCCESSFUL', label: 'notification-types.FIAT_WITHDRAW_SUCCESSFUL' },
  { value: 'FIAT_WITHDRAW_REVERSED', label: 'notification-types.FIAT_WITHDRAW_REVERSED' },
  { value: 'FIAT_WITHDRAW_FAILED', label: 'notification-types.FIAT_WITHDRAW_FAILED' },
  { value: 'FIAT_WITHDRAW_REJECTED', label: 'notification-types.FIAT_WITHDRAW_REJECTED' },
  {
    value: 'OTC_INVENTORY_WARN_THRESHOLD',
    label: 'notification-types.OTC_INVENTORY_WARN_THRESHOLD',
  },
  {
    value: 'OTC_INVENTORY_ALERT_THRESHOLD',
    label: 'notification-types.OTC_INVENTORY_ALERT_THRESHOLD',
  },
  { value: 'OTC_INVENTORY_NEGATIVE', label: 'notification-types.OTC_INVENTORY_NEGATIVE' },
  {
    value: 'OTC_TRADE_REQUIRES_FULFILLMENT',
    label: 'notification-types.OTC_TRADE_REQUIRES_FULFILLMENT',
  },
  {
    value: 'OTC_PROVIDER_BALANCE_SYNC_FAILED',
    label: 'notification-types.OTC_PROVIDER_BALANCE_SYNC_FAILED',
  },
  { value: 'ORACLE_USDT_PRICE_STALE', label: 'notification-types.ORACLE_USDT_PRICE_STALE' },
  { value: 'ORACLE_MEDIAN_DIVERGENCE', label: 'notification-types.ORACLE_MEDIAN_DIVERGENCE' },
  { value: 'KUCOIN_API_UNAVAILABLE', label: 'notification-types.KUCOIN_API_UNAVAILABLE' },
  {
    value: 'FIAT_WITHDRAW_AWAITING_APPROVAL',
    label: 'notification-types.FIAT_WITHDRAW_AWAITING_APPROVAL',
  },
  {
    value: 'FIAT_MANUAL_DEPOSIT_AWAITING_APPROVAL',
    label: 'notification-types.FIAT_MANUAL_DEPOSIT_AWAITING_APPROVAL',
  },
  {
    value: 'FIAT_JIBIT_TOKEN_REFRESH_FAILED',
    label: 'notification-types.FIAT_JIBIT_TOKEN_REFRESH_FAILED',
  },
  { value: 'FIAT_JIBIT_JOB_FAILED', label: 'notification-types.FIAT_JIBIT_JOB_FAILED' },
  { value: 'KYC_SUBMISSION_QUEUED', label: 'notification-types.KYC_SUBMISSION_QUEUED' },
  {
    value: 'KYC_ASSESSMENT_RETRY_ENQUEUED',
    label: 'notification-types.KYC_ASSESSMENT_RETRY_ENQUEUED',
  },
  { value: 'LEDGER_SETTLEMENT_MISMATCH', label: 'notification-types.LEDGER_SETTLEMENT_MISMATCH' },
  {
    value: 'LEDGER_DAILY_SNAPSHOT_FAILED',
    label: 'notification-types.LEDGER_DAILY_SNAPSHOT_FAILED',
  },
  { value: 'SCHEDULER_JOB_FAILED', label: 'notification-types.SCHEDULER_JOB_FAILED' },
];

export const FEATURE_DISPLAY_TYPE: {
  value: FeatureDisplayType;
  label: string;
}[] = [
  { value: 'SHOW', label: 'feature-display-types.SHOW' },
  { value: 'HIDDEN', label: 'feature-display-types.HIDDEN' },
  { value: 'DISABLE', label: 'feature-display-types.DISABLE' },
];

export const FEATURE_BADGE: {
  value: FeatureBadgeType;
  label: string;
}[] = [
  { value: 'NEW', label: 'feature-badges.NEW' },
  { value: 'COMING_SOON', label: 'feature-badges.COMING_SOON' },
  { value: 'No_BADGE', label: 'feature-badges.No_BADGE' },
  { value: 'TESTING', label: 'feature-badges.TESTING' },
];

export const BANNER_STATUS: {
  value: 'enable' | 'disable' | 'all';
  label: string;
}[] = [
  { value: 'all', label: 'all' },
  { value: 'enable', label: 'active' },
  { value: 'disable', label: 'not-active' },
];

export const NOTIFICATION_CATEGORY: {
  value: CategoryType;
  label: string;
}[] = [
  { value: 'GENERAL', label: 'notification-categories.GENERAL' },
  { value: 'NEWS', label: 'notification-categories.NEWS' },
  { value: 'SECURITY', label: 'notification-categories.SECURITY' },
  { value: 'KYC', label: 'notification-categories.KYC' },
  { value: 'TRANSACTION', label: 'notification-categories.TRANSACTION' },
  { value: 'OPS', label: 'notification-categories.OPS' },
];

export const DEPOSIT_STATUS: {
  value: FiatDepositStatusType;
  label: string;
}[] = [
  { value: 'PENDING', label: 'deposit-statuses.PENDING' },
  { value: 'SUCCESSFUL', label: 'deposit-statuses.SUCCESSFUL' },
  { value: 'FAILED', label: 'deposit-statuses.FAILED' },
  {
    value: 'WAITING_FOR_ADMIN_APPROVAL',
    label: 'deposit-statuses.WAITING_FOR_ADMIN_APPROVAL',
  },
  { value: 'ADMIN_APPROVED', label: 'deposit-statuses.ADMIN_APPROVED' },
  { value: 'ADMIN_REJECTED', label: 'deposit-statuses.ADMIN_REJECTED' },
];

export const WITHDRAW_STATUS: {
  value: FiatWithdrawStatusType;
  label: string;
}[] = [
  { value: 'INITIATED', label: 'withdraw-statuses.INITIATED' },
  { value: 'PENDING', label: 'withdraw-statuses.PENDING' },
  { value: 'SENT', label: 'withdraw-statuses.SENT' },
  { value: 'SUCCESSFUL', label: 'withdraw-statuses.SUCCESSFUL' },
  { value: 'FAILED', label: 'withdraw-statuses.FAILED' },
  { value: 'REVERSED', label: 'withdraw-statuses.REVERSED' },
  { value: 'WAITING_FOR_ADMIN_APPROVAL', label: 'withdraw-statuses.WAITING_FOR_ADMIN_APPROVAL' },
  { value: 'ADMIN_APPROVED', label: 'withdraw-statuses.ADMIN_APPROVED' },
  { value: 'ADMIN_REJECTED', label: 'withdraw-statuses.ADMIN_REJECTED' },
];

export const DEPOSIT_TYPE: {
  value: DepositType;
  label: string;
}[] = [
  { value: 'ACCOUNT_TO_ACCOUNT', label: 'deposit-types.ACCOUNT_TO_ACCOUNT' },
  { value: 'CARD_TO_CARD', label: 'deposit-types.CARD_TO_CARD' },
  { value: 'MANUAL', label: 'deposit-types.MANUAL' },
];

export const TRADE_STATUS: {
  value: OTCTradeStatusType;
  label: string;
}[] = [
  { value: 'INITIAL', label: 'trade-status.INITIAL' },
  { value: 'SENT', label: 'trade-status.SENT' },
  { value: 'COMPLETED', label: 'trade-status.COMPLETED' },
  { value: 'AWAITING_FULFILLMENT', label: 'trade-status.AWAITING_FULFILLMENT' },
  { value: 'INCOMPLETE', label: 'trade-status.INCOMPLETE' },
];

export const MARKET_CONFIGS_STATUS: {
  value: OTCMarketStatusType;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'market-status.ACTIVE' },
  { value: 'INACTIVATED_BY_ADMIN', label: 'market-status.INACTIVATED_BY_ADMIN' },
  { value: 'INACTIVATED_BY_PLATFORM', label: 'market-status.INACTIVATED_BY_PLATFORM' },
];
