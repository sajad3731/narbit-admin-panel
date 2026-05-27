import { useMutation, useQueryClient } from '@tanstack/react-query';

import { recordInitialSeedApiV1AdminOtcProviderInventoryMovementsInitialSeedPost } from 'src/api/generated/api';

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
      recordInitialSeedApiV1AdminOtcProviderInventoryMovementsInitialSeedPost(
        mapRecordInventoryMovementInput(input)
      ),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
