import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcUpdateOtcProviderInventoryConfig } from '@/api/generated/api';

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
      otcUpdateOtcProviderInventoryConfig(uuid, mapUpdateInventoryConfigInput(input)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-configs'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] });
    },
  });
};
