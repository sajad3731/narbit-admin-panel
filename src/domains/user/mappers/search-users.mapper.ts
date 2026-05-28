import type { SortDirection } from '@mui/material';
import type {
  UserType,
  KYCLevelType,
  UserSummaryOutputDTOV1,
  VerificationStatusType,
  UserActivationStatusType,
  SearchUsersApiV1AdminUsersGetParams,
} from 'src/api/generated/api';

import { fullNameCreator } from 'src/utils/fullname-creator';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';
import { addPhoneCountryPrefix, removePhoneCountryPrefix } from 'src/utils/format-number';

const orderByMapper: Partial<Record<string, 'created_at'>> = {
  createdAt: 'created_at',
};

export interface MappedSearchUsersInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  nationalCode?: string | null;
  userId?: string | null;
  userType?: string[] | null;
  status?: string[] | null;
  level?: string[] | null;
  createdAtFrom?: string | null;
  createdAtTo?: string | null;
}

export const mapSearchUsersInput = (
  input: MappedSearchUsersInput
): SearchUsersApiV1AdminUsersGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  first_name: input.firstName,
  last_name: input.lastName,
  full_name: input.fullName,
  phone_number: addPhoneCountryPrefix(input.phone),
  email: input.email,
  national_code: input.nationalCode,
  user_uuid: input.userId,
  user_type: input.userType,
  status_type: input.status,
  kyc_level_type: input.level,
  created_at_from: input.createdAtFrom,
  created_at_to: input.createdAtTo,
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
