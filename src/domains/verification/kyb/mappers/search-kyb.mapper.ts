import type {
  LegalIdentityRequestOutputDTOV1,
  SearchLegalIdentityRequestsSortColumnsType,
  UserSearchLegalIdentityRequestsParams,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';

import { toApiDateTime } from '@/utils/date';
import { removePhoneCountryPrefix } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// Only the table-mechanics keys are renamed; the filters (`search`,
// `status_types`, `created_at_from`, `created_at_to`) pass straight through —
// the range only has to be turned into the ISO string the endpoint takes.
export type MappedSearchKybInput = Omit<
  UserSearchLegalIdentityRequestsParams,
  'page' | 'page_size' | 'sort_field' | 'sort_order' | 'created_at_from' | 'created_at_to'
> & {
  page?: number;
  rowsPerPage?: number;
  orderBy?: SearchLegalIdentityRequestsSortColumnsType;
  order?: SortDirection;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  created_at_from?: DateInput;
  created_at_to?: DateInput;
};

export const mapSearchKybInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  created_at_from,
  created_at_to,
  ...input
}: MappedSearchKybInput): UserSearchLegalIdentityRequestsParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_field: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
  // Both ends are inclusive, so the range covers whole days: from midnight of
  // the first to the last moment of the last.
  created_at_from: toApiDateTime(created_at_from, 'start'),
  created_at_to: toApiDateTime(created_at_to, 'end'),
  ...input,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchKyb = ReturnType<typeof mapSearchKyb>;

export const mapSearchKyb = ({
  legal_identity_uuid,
  contact_phone_number,
  ...kyb
}: LegalIdentityRequestOutputDTOV1) => ({
  id: legal_identity_uuid,
  phone: removePhoneCountryPrefix(contact_phone_number),
  ...kyb,
});
