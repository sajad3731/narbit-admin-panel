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
  { value: 'FORGET_PASSWORD', label: 'notification-types.FORGET_PASSWORD' },
  { value: 'KYC_LEVEL1_REJECTED', label: 'notification-types.KYC_LEVEL1_REJECTED' },
  { value: 'KYC_LEVEL1_APPROVED', label: 'notification-types.KYC_LEVEL1_APPROVED' },
  { value: 'KYC_LEVEL2_REJECTED', label: 'notification-types.KYC_LEVEL2_REJECTED' },
  { value: 'KYC_LEVEL2_APPROVED', label: 'notification-types.KYC_LEVEL2_APPROVED' },
  {
    value: 'ALREADY_REGISTERED_REDIRECT_TO_LOGIN',
    label: 'notification-types.ALREADY_REGISTERED_REDIRECT_TO_LOGIN',
  },
  { value: 'USER_NOT_REGISTERED', label: 'notification-types.USER_NOT_REGISTERED' },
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
