import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsPost } from 'src/api/generated/api';

import {
  mapCreateInventoryConfigInput,
  type MappedCreateInventoryConfigInput,
} from '../mappers/update-inventory-config.mapper';

export const useCreateInventoryConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createOtcProviderInventoryConfig'],
    mutationFn: (input: MappedCreateInventoryConfigInput) =>
      createOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsPost(
        mapCreateInventoryConfigInput(input)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-configs'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] });
    },
  });
};
