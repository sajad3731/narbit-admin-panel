import type {
  LegalIdentityRequestOutputDTOV1,
  SearchLegalIdentityRequestsSortColumnsType,
  UserSearchLegalIdentityRequestsParams,
} from '@/api/generated/api';
import type { SortDirection } from '@mui/material';

import { removePhoneCountryPrefix } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// Only the table-mechanics keys are renamed; the filters (`search`,
// `status_types`, `created_at_from`, `created_at_to`) pass straight through.
export interface MappedSearchKybInput extends Omit<
  UserSearchLegalIdentityRequestsParams,
  'page' | 'page_size' | 'sort_field' | 'sort_order'
> {
  page?: number;
  rowsPerPage?: number;
  orderBy?: SearchLegalIdentityRequestsSortColumnsType;
  order?: SortDirection;
}

export const mapSearchKybInput = ({
  page,
  rowsPerPage,
  orderBy,
  order,
  ...input
}: MappedSearchKybInput): UserSearchLegalIdentityRequestsParams => ({
  page: tablePageCorrection(page),
  page_size: rowsPerPage,
  sort_field: orderBy,
  sort_order: order !== undefined ? sortOrderCorrection(order, true) : undefined,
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
