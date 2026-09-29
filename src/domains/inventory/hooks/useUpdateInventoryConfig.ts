import type {
  CurrencyType,
  UpdateOTCProviderInventoryConfigRestInputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { otcUpdateOtcProviderInventoryConfig } from '@/api/generated/api';

import { mapUpdateInventoryConfigInput } from '../mappers/update-inventory-config.mapper';

interface UseUpdateInventoryConfigVariables {
  uuid: string;
  /** Drives the toman→rial conversion of the desired balance (IRR only). */
  currencyType: CurrencyType;
  input: UpdateOTCProviderInventoryConfigRestInputDTOV1;
}

/** Saving creates a new config version; the current one is archived. */
export const useUpdateInventoryConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateOtcProviderInventoryConfig'],
    mutationFn: ({ uuid, currencyType, input }: UseUpdateInventoryConfigVariables) =>
      otcUpdateOtcProviderInventoryConfig(uuid, mapUpdateInventoryConfigInput(input, currencyType)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inventory-dashboard'] }),
  });
};
