import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getGetInventoryDashboardApiV1AdminOtcInventoryDashboardGetQueryKey,
  createOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsPost,
  getSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetQueryKey,
} from 'src/api/generated/api';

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
      queryClient.invalidateQueries({
        queryKey:
          getSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetQueryKey(),
      });
      queryClient.invalidateQueries({
        queryKey: getGetInventoryDashboardApiV1AdminOtcInventoryDashboardGetQueryKey(),
      });
    },
  });
};
