import type { RejectFiatDepositRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedRejectWithdrawalInput {
  id: string;
  description: string;
  adminNote?: string | null;
}

export const mapRejectWithdrawalInput = (
  input: MappedRejectWithdrawalInput
): RejectFiatDepositRestInputDTOV1 & { id: string } => ({
  id: input.id,
  description: input.description,
  admin_note: input.adminNote,
});
