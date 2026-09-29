import type { UpsertPayoutLimitConfigRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingUpsertPayoutLimitConfig } from '@/api/generated/api';

import {
  mapPayoutLimitConfig,
  mapUpsertPayoutLimitConfigInput,
} from '../mappers/payout-limit-config.mapper';

export const useUpsertPayoutLimitConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['upsertPayoutLimitConfig'],
    mutationFn: (input: UpsertPayoutLimitConfigRestInputDTOV1) =>
      marketingUpsertPayoutLimitConfig(mapUpsertPayoutLimitConfigInput(input)).then(
        mapPayoutLimitConfig
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payout-limit-config'] });
    },
  });
};
