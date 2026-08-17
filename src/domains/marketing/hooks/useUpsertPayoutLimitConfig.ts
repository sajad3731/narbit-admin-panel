import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingUpsertPayoutLimitConfig } from '@/api/generated/api';

import {
  mapPayoutLimitConfig,
  mapUpsertPayoutLimitConfigInput,
  type MappedUpsertPayoutLimitConfigInput,
} from '../mappers/payout-limit-config.mapper';

export const useUpsertPayoutLimitConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['upsertPayoutLimitConfig'],
    mutationFn: (input: MappedUpsertPayoutLimitConfigInput) =>
      marketingUpsertPayoutLimitConfig(mapUpsertPayoutLimitConfigInput(input)).then(
        mapPayoutLimitConfig
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payout-limit-config'] });
    },
  });
};
