import type { RecordInventoryMovementRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordCorrection } from '@/api/generated/api';

import { mapRecordInventoryMovementInput } from '../mappers/record-inventory-movement.mapper';
import { invalidateAfterMovement } from './internal-invalidations';

/** A permanent accounting entry that fixes a genuine discrepancy in a provider's stock. */
export const useRecordCorrection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryCorrection'],
    mutationFn: (input: RecordInventoryMovementRestInputDTOV1) =>
      otcRecordCorrection(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
