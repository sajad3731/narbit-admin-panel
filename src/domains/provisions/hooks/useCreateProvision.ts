import type { UseMutationOptions } from '@tanstack/react-query';
import type { MarketProvisionOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { createMarketProvisionApiV1AdminPriceProvisionsPost } from 'src/api/generated/api';

import {
  mapCreateProvision,
  mapCreateProvisionInput,
  type MappedCreateProvision,
  type MappedCreateProvisionInput,
} from '../mappers/create-provision.mapper';

type OnSuccessCallback = (
  data: MappedCreateProvision,
  variables: MappedCreateProvisionInput,
  context: unknown
) => void;

type UseCreateProvisionOptions = Omit<
  UseMutationOptions<MarketProvisionOutputDTOV1, any, MappedCreateProvisionInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateProvision = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateProvisionOptions
) =>
  useMutation<MarketProvisionOutputDTOV1, any, MappedCreateProvisionInput, unknown>({
    mutationKey: ['createMarketProvisionApiV1AdminPriceProvisionsPost'],
    mutationFn: (rawData: MappedCreateProvisionInput) =>
      createMarketProvisionApiV1AdminPriceProvisionsPost(mapCreateProvisionInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      // ['provisions'] invalidation is handled by the create/edit market pages
      // (src/pages/configs/markets), which invalidate once when leaving the page.
      onSuccess?.(mapCreateProvision(data), variables, context);
    },
    ...options,
  });
