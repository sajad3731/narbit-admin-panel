import type { KYCLevelType, UserActivationStatusType } from 'src/api/generated/api';

export const USER_LEVEL: {
  value: KYCLevelType;
  label: string;
}[] = [
  { value: 'ZEROTH', label: 'kyc-level.zeroth' },
  { value: 'BASIC', label: 'kyc-level.basic' },
  { value: 'FIRST', label: 'kyc-level.first' },
  { value: 'SECOND', label: 'kyc-level.second' },
];

export const ACCOUNT_STATUS: {
  value: UserActivationStatusType;
  label: string;
}[] = [
  { value: 'ACTIVE', label: 'user-status.active' },
  { value: 'INACTIVE', label: 'user-status.inactive' },
  { value: 'BLOCKED', label: 'user-status.blocked' },
];

export const LATEST_MOCK: {
  value: string;
  label: string;
}[] = [
  { value: 'admin', label: 'مدیر' },
  { value: 'editor', label: 'ویرایشگر' },
  { value: 'viewer', label: 'بازدیدکننده' },
];
