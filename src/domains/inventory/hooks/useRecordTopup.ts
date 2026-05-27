import { useMutation, useQueryClient } from '@tanstack/react-query';

import { recordTopupApiV1AdminOtcProviderInventoryMovementsTopupPost } from 'src/api/generated/api';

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
      recordTopupApiV1AdminOtcProviderInventoryMovementsTopupPost(
        mapRecordInventoryMovementInput(input)
      ),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
