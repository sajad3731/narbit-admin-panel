import type { SortDirection } from '@mui/material';
import type {
  BankType,
  UserDTOV1,
  DepositType,
  BankAccountDTOV1,
  FiatDepositStatusType,
  FiatDepositOutputDTOV1,
  SearchFiatDepositsSortColumnsType,
  SearchFiatDepositsApiV1AdminFiatDepositsGetParams,
} from 'src/api/generated/api';

import { rialToTomanString } from 'src/utils/money-api';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';
import { addPhoneCountryPrefix, normalizeAndTrimDecimal } from 'src/utils/format-number';

// ----------------------------------------------------------------------------- //

const orderByMapper: Partial<
  Record<keyof MappedSearchDeposits, SearchFiatDepositsSortColumnsType>
> = {
  amount: 'amount',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

export interface MappedSearchDepositsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: 'amount' | 'createdAt' | 'updatedAt';
  order?: SortDirection;
  userId?: string | null;
  status?: FiatDepositStatusType | null;
  type?: DepositType | null;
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

export const mapSearchDepositsInput = (
  input: MappedSearchDepositsInput
): SearchFiatDepositsApiV1AdminFiatDepositsGetParams => ({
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
  deposit_status_type: input.status,
  deposit_type: input.type,
  date_from: input.from,
  date_to: input.to,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchDeposits {
  id: string;
  userId: string;
  user: UserDTOV1;
  userAccountId: string;
  userBankAccountId: string;
  userBankAccount: BankAccountDTOV1;
  platformBankAccountConfigId: string;
  receiptFileId?: string | null;
  receiptFileUrl?: string | null;
  amount: string;
  serviceFee?: string | null;
  paymentServiceFee: string | null;
  bankTransactionId: string | null;
  paymentServiceTransactionId: string | null;
  status: FiatDepositStatusType;
  type: DepositType;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSearchDeposits = (deposit: FiatDepositOutputDTOV1): MappedSearchDeposits => ({
  id: deposit.fiat_deposit_uuid,
  userId: deposit.user_uuid,
  user: deposit.user,
  userAccountId: deposit.user_account_uuid,
  userBankAccountId: deposit.user_bank_account_uuid,
  userBankAccount: deposit.user_bank_account,
  platformBankAccountConfigId: deposit.platform_bank_account_config_uuid,
  receiptFileId: deposit.receipt_file_uuid,
  receiptFileUrl: deposit.receipt_file_url,
  amount: rialToTomanString(normalizeAndTrimDecimal(deposit.amount))!,
  serviceFee: deposit.service_fee,
  paymentServiceFee: deposit.payment_service_fee,
  bankTransactionId: deposit.bank_transaction_id,
  paymentServiceTransactionId: deposit.payment_service_transaction_id,
  status: deposit.deposit_status_type,
  type: deposit.deposit_type,
  isDeleted: deposit.is_deleted,
  createdAt: deposit.created_at,
  updatedAt: deposit.updated_at,
  createdByAdmin: deposit.created_by_admin,
  updatedByAdmin: deposit.updated_by_admin,
});
