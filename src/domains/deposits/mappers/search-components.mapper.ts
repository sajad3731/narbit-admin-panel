import type {
  FiatDepositOutputDTOV1,
  SearchFiatDepositsApiV1AdminFiatDepositsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchDepositsInput {
  page?: number;
  rowsPerPage?: number;
  userId?: string | null;
  status?: string | null;
  type?: string | null;
  from?: string | null;
  to?: string | null;
}

export const mapSearchDepositsInput = (
  input: MappedSearchDepositsInput
): SearchFiatDepositsApiV1AdminFiatDepositsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  user_uuid: input.userId,
  deposit_status_type: input.status,
  deposit_type: input.type,
  date_from: input.from,
  date_to: input.to,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchDeposits {
  id: string;
  userId: string;
  userAccountId: string;
  userBankAccountId: string;
  platformBankAccountConfigId: string;
  receiptFileId: string | null;
  receiptFileUrl?: string | null;
  amount: string;
  serviceFee: string | null;
  paymentServiceFee: string | null;
  bankTransactionId: string | null;
  paymentServiceTransactionId: string | null;
  status: string;
  type: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSearchDeposits = (deposit: FiatDepositOutputDTOV1): MappedSearchDeposits => ({
  id: deposit.fiat_deposit_uuid,
  userId: deposit.user_uuid,
  userAccountId: deposit.user_account_uuid,
  userBankAccountId: deposit.user_bank_account_uuid,
  platformBankAccountConfigId: deposit.platform_bank_account_config_uuid,
  receiptFileId: deposit.receipt_file_uuid,
  receiptFileUrl: deposit.receipt_file_url,
  amount: deposit.amount,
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
