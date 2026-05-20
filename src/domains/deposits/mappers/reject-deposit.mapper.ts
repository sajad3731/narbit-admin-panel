import type { RejectFiatDepositRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedRejectDepositInput {
  id: string;
  description: string;
  adminNote?: string | null;
}

export const mapRejectDepositInput = (
  input: MappedRejectDepositInput
): RejectFiatDepositRestInputDTOV1 & { id: string } => ({
  id: input.id,
  description: input.description,
  admin_note: input.adminNote,
});
