import type { SortDirection } from '@mui/material';
import type {
  BankType,
  UserDTOV1,
  WithdrawType,
  BankAccountDTOV1,
  FiatWithdrawStatusType,
  FiatWithdrawOutputDTOV1,
  SearchFiatWithdrawalsSortColumnsType,
  SearchFiatWithdrawalsApiV1AdminFiatWithdrawalsGetParams,
} from 'src/api/generated/api';

import { rialToTomanString } from 'src/utils/money-api';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';
import { addPhoneCountryPrefix, normalizeAndTrimDecimal } from 'src/utils/format-number';

// ----------------------------------------------------------------------------- //

const orderByMapper: Partial<
  Record<keyof MappedSearchWithdrawals, SearchFiatWithdrawalsSortColumnsType>
> = {
  amount: 'amount',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

export interface MappedSearchWithdrawalsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: 'amount' | 'createdAt' | 'updatedAt';
  order?: SortDirection;
  userId?: string | null;
  status?: FiatWithdrawStatusType | null;
  type?: WithdrawType | null;
  from?: string | null;
  to?: string | null;
  fullName?: string | null;
  phone?: string | null;
  nationalCode?: string | null;
  bank?: BankType | null;
  cardNumber?: string | null;
  sheba?: string | null;
  accountNumber?: string | null;
}

export const mapSearchWithdrawalsInput = (
  input: MappedSearchWithdrawalsInput
): SearchFiatWithdrawalsApiV1AdminFiatWithdrawalsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.userId,
  full_name: input.fullName,
  phone_number: addPhoneCountryPrefix(input.phone),
  national_code: input.nationalCode,
  bank_type: input.bank,
  card_number: input.cardNumber,
  sheba_number: input.sheba,
  account_number: input.accountNumber,
  withdraw_status_type: input.status,
  withdraw_type: input.type,
  date_from: input.from,
  date_to: input.to,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchWithdrawals {
  id: string;
  userId: string;
  user: UserDTOV1;
  userAccountId: string;
  userBankAccountId: string;
  userBankAccount: BankAccountDTOV1;
  platformBankAccountConfigId: string;
  amount: string;
  serviceFee?: string | null;
  paymentServiceFee: string | null;
  bankTransactionId: string | null;
  paymentServiceTransactionId: string | null;
  status: FiatWithdrawStatusType;
  type: WithdrawType;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSearchWithdrawals = (
  Withdrawal: FiatWithdrawOutputDTOV1
): MappedSearchWithdrawals => ({
  id: Withdrawal.fiat_withdraw_uuid,
  userId: Withdrawal.user_uuid,
  user: Withdrawal.user,
  userAccountId: Withdrawal.user_account_uuid,
  userBankAccountId: Withdrawal.user_bank_account_uuid,
  userBankAccount: Withdrawal.user_bank_account,
  platformBankAccountConfigId: Withdrawal.platform_bank_account_config_uuid,
  amount: rialToTomanString(normalizeAndTrimDecimal(Withdrawal.amount))!,
  serviceFee: Withdrawal.service_fee,
  paymentServiceFee: Withdrawal.payment_service_fee,
  bankTransactionId: Withdrawal.bank_transaction_id,
  paymentServiceTransactionId: Withdrawal.payment_service_transaction_id,
  status: Withdrawal.withdraw_status_type,
  type: Withdrawal.withdraw_type,
  isDeleted: Withdrawal.is_deleted,
  createdAt: Withdrawal.created_at,
  updatedAt: Withdrawal.updated_at,
  createdByAdmin: Withdrawal.created_by_admin,
  updatedByAdmin: Withdrawal.updated_by_admin,
});
