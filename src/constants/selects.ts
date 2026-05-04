import type { KYCLevelType, UserActivationStatusType } from 'src/api/generated/api';

export const USER_LEVEL: {
  value: KYCLevelType;
  label: string;
}[] = [
  { value: 'ZEROTH', label: 'kyc-level.zeroth' },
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

export const KYC_DOCUMENT_TYPE: {
  value: string;
  label: string;
}[] = [
  { value: 'PENDING', label: 'kyc-assess-type.pending' },
  { value: 'APPROVED', label: 'kyc-assess-type.approved' },
  { value: 'REJECTED', label: 'kyc-assess-type.rejected' },
];

export const LATEST_MOCK: {
  value: string;
  label: string;
}[] = [
  { value: 'admin', label: 'مدیر' },
  { value: 'editor', label: 'ویرایشگر' },
  { value: 'viewer', label: 'بازدیدکننده' },
];
