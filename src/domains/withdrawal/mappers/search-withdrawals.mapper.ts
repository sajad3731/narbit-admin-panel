import type {
  BankAccountDTOV1,
  BankType,
  FiatSearchFiatWithdrawalsParams,
  FiatWithdrawOutputDTOV1,
  FiatWithdrawStatusType,
  SearchFiatWithdrawalsSortColumnsType,
  UserDTOV1,
  WithdrawType,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';
import type { SortDirection } from '@mui/material';

import { toApiDateTime } from '@/utils/date';
import { addPhoneCountryPrefix, rialToToman } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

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
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  from?: DateInput;
  to?: DateInput;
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
): FiatSearchFiatWithdrawalsParams => ({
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
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  date_from: toApiDateTime(input.from, 'start'),
  date_to: toApiDateTime(input.to, 'end'),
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
  finalAmount: number | null;
}

export const mapSearchWithdrawals = (
  withdrawal: FiatWithdrawOutputDTOV1
): MappedSearchWithdrawals => ({
  id: withdrawal.fiat_withdraw_uuid,
  userId: withdrawal.user_uuid,
  user: withdrawal.user,
  userAccountId: withdrawal.user_account_uuid,
  userBankAccountId: withdrawal.user_bank_account_uuid,
  userBankAccount: withdrawal.user_bank_account,
  platformBankAccountConfigId: withdrawal.platform_bank_account_config_uuid,
  amount: rialToToman(withdrawal.amount),
  serviceFee: rialToToman(withdrawal.service_fee),
  paymentServiceFee: rialToToman(withdrawal.payment_service_fee),
  bankTransactionId: withdrawal.bank_transaction_id,
  paymentServiceTransactionId: withdrawal.payment_service_transaction_id,
  status: withdrawal.withdraw_status_type,
  type: withdrawal.withdraw_type,
  isDeleted: withdrawal.is_deleted,
  createdAt: withdrawal.created_at,
  updatedAt: withdrawal.updated_at,
  createdByAdmin: withdrawal.created_by_admin,
  updatedByAdmin: withdrawal.updated_by_admin,
  finalAmount: rialToToman(Number(withdrawal.amount) - Number(withdrawal.service_fee)),
});
