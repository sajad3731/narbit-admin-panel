import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getGetInventoryDashboardApiV1AdminOtcInventoryDashboardGetQueryKey,
  getSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetQueryKey,
  updateOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsOtcProviderInventoryConfigUuidPut,
} from 'src/api/generated/api';

import {
  mapUpdateInventoryConfigInput,
  type MappedUpdateInventoryConfigInput,
} from '../mappers/update-inventory-config.mapper';

interface UseUpdateInventoryConfigVariables {
  uuid: string;
  input: MappedUpdateInventoryConfigInput;
}

export const useUpdateInventoryConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateOtcProviderInventoryConfig'],
    mutationFn: ({ uuid, input }: UseUpdateInventoryConfigVariables) =>
      updateOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsOtcProviderInventoryConfigUuidPut(
        uuid,
        mapUpdateInventoryConfigInput(input)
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
