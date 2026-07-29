import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation } from '@tanstack/react-query';

import { type OTCMarketConfigOutputDTOV1, otcCreateOtcMarketConfig } from '@/api/generated/api';

import {
  mapCreateMarketConfigsInput,
  type MappedCreateMarketConfigsInput,
} from '../mappers/create-market-configs.mapper';

type OnSuccessCallback = (
  data: OTCMarketConfigOutputDTOV1,
  variables: MappedCreateMarketConfigsInput,
  context: unknown
) => void;

type UseCreateMarketConfigsOptions = Omit<
  UseMutationOptions<OTCMarketConfigOutputDTOV1, any, MappedCreateMarketConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateMarketConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateMarketConfigsOptions
) =>
  useMutation<OTCMarketConfigOutputDTOV1, any, MappedCreateMarketConfigsInput, unknown>({
    mutationKey: ['otcCreateOtcMarketConfig'],
    mutationFn: (rawData: MappedCreateMarketConfigsInput) =>
      otcCreateOtcMarketConfig(mapCreateMarketConfigsInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      // ['markets'] / ['provisions'] invalidation is handled by the create/edit
      // market pages (src/pages/configs/markets), which run the market and
      // provision mutations together and invalidate once when leaving the page.
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
