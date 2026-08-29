import type { ManualTransferRestInputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { marketingConfirmManualTransfer } from '@/api/generated/api';

import {
  mapManualTransferConfirmation,
  mapManualTransferInput,
} from '../mappers/manual-transfer.mapper';

/**
 * The dry run before the money moves: the same body the execution takes, sent
 * for a summary instead of a transfer. It answers with the totals, the sender's
 * available balance and a warning when the ceiling would be crossed — nothing
 * is transferred and nothing is stored.
 */
export const useConfirmManualTransfer = () =>
  useMutation({
    mutationKey: ['confirmManualTransfer'],
    mutationFn: async (input: ManualTransferRestInputDTOV1) =>
      mapManualTransferConfirmation(
        await marketingConfirmManualTransfer(mapManualTransferInput(input))
      ),
  });
