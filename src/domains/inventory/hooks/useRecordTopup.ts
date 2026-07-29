import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordTopup } from '@/api/generated/api';

import { invalidateAfterMovement } from './internal-invalidations';
import {
  mapRecordInventoryMovementInput,
  type MappedRecordInventoryMovementInput,
} from '../mappers/record-inventory-movement.mapper';

export const useRecordTopup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryTopup'],
    mutationFn: (input: MappedRecordInventoryMovementInput) =>
      otcRecordTopup(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
