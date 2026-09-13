import type { RecordInventoryMovementRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordWithdrawal } from '@/api/generated/api';

import { mapRecordInventoryMovementInput } from '../mappers/record-inventory-movement.mapper';
import { invalidateAfterMovement } from './internal-invalidations';

/** Stock offloaded from a provider — the platform selling a surplus off. */
export const useRecordWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryWithdrawal'],
    mutationFn: (input: RecordInventoryMovementRestInputDTOV1) =>
      otcRecordWithdrawal(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
