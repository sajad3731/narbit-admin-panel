import type { RecordManualTradeFillRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcRecordManualTradeFill } from '@/api/generated/api';

import { mapRecordManualTradeFillInput } from '../mappers/record-manual-trade-fill.mapper';
import { invalidateAfterMovement } from './internal-invalidations';

/**
 * A buy or sell typed in by an admin — booked as a trade fill pair (base and
 * quote leg, same provider), exactly like a settled user trade.
 */
export const useRecordManualTradeFill = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['recordInventoryManualTradeFill'],
    mutationFn: (input: RecordManualTradeFillRestInputDTOV1) =>
      otcRecordManualTradeFill(mapRecordManualTradeFillInput(input)),
    onSuccess: () => invalidateAfterMovement(queryClient),
  });
};
