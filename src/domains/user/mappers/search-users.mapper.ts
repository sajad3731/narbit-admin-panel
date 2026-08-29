import type { SortDirection } from '@mui/material';
import type {
  UserType,
  KYCLevelType,
  UserSummaryOutputDTOV1,
  VerificationStatusType,
  UserActivationStatusType,
  UserSearchUsersParams,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';

import { toApiDateTime } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';
import { addPhoneCountryPrefix, removePhoneCountryPrefix } from '@/utils/number';

const orderByMapper: Partial<Record<string, 'created_at'>> = {
  createdAt: 'created_at',
};

export interface MappedSearchUsersInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  nationalCode?: string | null;
  userId?: string | null;
  userType?: UserType[] | null;
  status?: UserActivationStatusType[] | null;
  level?: KYCLevelType[] | null;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  from?: DateInput;
  to?: DateInput;
}

export const mapSearchUsersInput = (input: MappedSearchUsersInput): UserSearchUsersParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  full_name: input.fullName,
  phone_number: addPhoneCountryPrefix(input.phone),
  email: input.email,
  national_code: input.nationalCode,
  user_uuid: input.userId,
  user_type: input.userType,
  status_type: input.status,
  kyc_level_type: input.level,
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  created_at_from: toApiDateTime(input.from, 'start'),
  created_at_to: toApiDateTime(input.to, 'end'),
});

export interface MappedSearchUsers {
  id: string;
  fullName: string;
  phone: string;
  nationalCode: string | null;
  level: KYCLevelType;
  status: UserActivationStatusType;
  email: string | null;
  emailVerification: VerificationStatusType | null;
  firstName: string | null;
  lastName: string | null;
  type: UserType;
  isDeleted: boolean;
  createdAt: string;
}

type MapSearchUsersFn = (user: UserSummaryOutputDTOV1) => MappedSearchUsers;

export const mapSearchUsers: MapSearchUsersFn = (user) => ({
  id: user.user_uuid,
  fullName: fullNameCreator(user.first_name, user.last_name),
  phone: removePhoneCountryPrefix(user.phone_number),
  nationalCode: user.national_code,
  level: user.kyc_level_type,
  status: user.status_type,
  email: user.email,
  emailVerification: user.email_verification_status_type,
  firstName: user.first_name,
  lastName: user.last_name,
  type: user.user_type,
  isDeleted: user.is_deleted,
  createdAt: user.created_at,
});
