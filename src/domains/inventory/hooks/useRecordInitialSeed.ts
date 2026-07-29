import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordInitialSeed } from '@/api/generated/api';

import { invalidateAfterMovement } from './internal-invalidations';
import {
  mapRecordInventoryMovementInput,
  type MappedRecordInventoryMovementInput,
} from '../mappers/record-inventory-movement.mapper';

export const useRecordInitialSeed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryInitialSeed'],
    mutationFn: (input: MappedRecordInventoryMovementInput) =>
      otcRecordInitialSeed(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
