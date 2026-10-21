import type {
  FiatSearchIdentifiedDepositsParams,
  IdentifiedDepositOutputDTOV1,
} from '@/api/generated/api';

import { rialToToman } from '@/utils/number';
import { tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

/**
 * Only the table-mechanics keys are renamed. Every filter is already named after
 * its query parameter and passes straight through.
 */
export type MappedSearchIdentifiedDepositsInput = Omit<
  FiatSearchIdentifiedDepositsParams,
  'page_size'
> & {
  rowsPerPage?: number;
};

export const mapSearchIdentifiedDepositsInput = ({
  rowsPerPage,
  ...params
}: MappedSearchIdentifiedDepositsInput): FiatSearchIdentifiedDepositsParams => ({
  ...params,
  page: tablePageCorrection(params.page),
  page_size: rowsPerPage,
});

// ----------------------------------------------------------------------------- //

/** An identified deposit, keyed by `id`, with the amount in display units. */
export type MappedIdentifiedDeposit = Omit<
  IdentifiedDepositOutputDTOV1,
  'identified_deposit_uuid'
> & {
  id: string;
};

export const mapIdentifiedDeposit = ({
  identified_deposit_uuid,
  ...deposit
}: IdentifiedDepositOutputDTOV1): MappedIdentifiedDeposit => ({
  ...deposit,
  id: identified_deposit_uuid,
  // Arrives in rial, displayed as toman.
  amount: rialToToman(deposit.amount),
});
