import type { RecordInventoryMovementRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordTopup } from '@/api/generated/api';

import { mapRecordInventoryMovementInput } from '../mappers/record-inventory-movement.mapper';
import { invalidateAfterMovement } from './internal-invalidations';

/** Stock sourced into a provider — the platform buying to refill it. */
export const useRecordTopup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryTopup'],
    mutationFn: (input: RecordInventoryMovementRestInputDTOV1) =>
      otcRecordTopup(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
