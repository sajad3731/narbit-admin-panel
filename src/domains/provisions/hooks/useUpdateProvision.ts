import type { UseMutationOptions } from '@tanstack/react-query';
import type { MarketProvisionOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateMarketProvisionApiV1AdminPriceProvisionsMarketProvisionUuidPut } from 'src/api/generated/api';

import {
  mapUpdateProvision,
  mapUpdateProvisionInput,
  type MappedUpdateProvision,
  type MappedUpdateProvisionInput,
} from '../mappers/update-provision.mapper';

type OnSuccessCallback = (
  data: MappedUpdateProvision,
  variables: MappedUpdateProvisionInput,
  context: unknown
) => void;

type UseUpdateProvisionOptions = Omit<
  UseMutationOptions<MarketProvisionOutputDTOV1, any, MappedUpdateProvisionInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateProvision = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateProvisionOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<MarketProvisionOutputDTOV1, any, MappedUpdateProvisionInput, unknown>({
    mutationKey: ['updateMarketProvisionApiV1AdminPriceProvisionsMarketProvisionUuidPut'],
    mutationFn: (rawData: MappedUpdateProvisionInput) => {
      const { id, ...data } = mapUpdateProvisionInput(rawData);
      return updateMarketProvisionApiV1AdminPriceProvisionsMarketProvisionUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapUpdateProvision(data), variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['provisions'] });
    },
    ...options,
  });
};
