import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordWithdrawal } from '@/api/generated/api';

import { invalidateAfterMovement } from './internal-invalidations';
import {
  mapRecordInventoryMovementInput,
  type MappedRecordInventoryMovementInput,
} from '../mappers/record-inventory-movement.mapper';

export const useRecordWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryWithdrawal'],
    mutationFn: (input: MappedRecordInventoryMovementInput) =>
      otcRecordWithdrawal(mapRecordInventoryMovementInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
