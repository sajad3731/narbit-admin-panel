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

export const KYC_DOCUMENT_TYPE: {
  value: string;
  label: string;
}[] = [
  { value: 'PENDING', label: 'kyc-document-type.pending' },
  { value: 'SUBMITTED', label: 'kyc-document-type.submitted' },
  { value: 'UNDER_REVIEW', label: 'kyc-document-type.under-review' },
  { value: 'APPROVED', label: 'kyc-document-type.approved' },
  { value: 'REJECTED', label: 'kyc-document-type.rejected' },
];

export const LATEST_MOCK: {
  value: string;
  label: string;
}[] = [
  { value: 'admin', label: 'مدیر' },
  { value: 'editor', label: 'ویرایشگر' },
  { value: 'viewer', label: 'بازدیدکننده' },
];
