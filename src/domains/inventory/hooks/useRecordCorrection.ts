import { useMutation, useQueryClient } from '@tanstack/react-query';

import { recordCorrectionApiV1AdminOtcProviderInventoryMovementsCorrectionPost } from 'src/api/generated/api';

import { invalidateAfterMovement } from './internal-invalidations';
import {
  mapRecordInventoryMovementInput,
  type MappedRecordInventoryMovementInput,
} from '../mappers/record-inventory-movement.mapper';

export const useRecordCorrection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryCorrection'],
    mutationFn: (input: MappedRecordInventoryMovementInput) =>
      recordCorrectionApiV1AdminOtcProviderInventoryMovementsCorrectionPost(
        mapRecordInventoryMovementInput(input)
      ),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
