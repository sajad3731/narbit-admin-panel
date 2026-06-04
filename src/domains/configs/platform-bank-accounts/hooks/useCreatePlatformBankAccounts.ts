import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { PlatformBankAccountConfigOutputDTOV1 } from 'src/api/generated/api';
import { createPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPost } from 'src/api/generated/api';

import {
  mapCreatePlatformBankAccountsInput,
  type MappedCreatePlatformBankAccountsInput,
} from '../mappers/create-platform-bank-accounts.mapper';

type OnSuccessCallback = (
  data: PlatformBankAccountConfigOutputDTOV1,
  variables: MappedCreatePlatformBankAccountsInput,
  context: unknown
) => void;

type UseCreatePlatformBankAccountsOptions = Omit<
  UseMutationOptions<
    PlatformBankAccountConfigOutputDTOV1,
    any,
    MappedCreatePlatformBankAccountsInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreatePlatformBankAccounts = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreatePlatformBankAccountsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<
    PlatformBankAccountConfigOutputDTOV1,
    any,
    MappedCreatePlatformBankAccountsInput,
    unknown
  >({
    mutationKey: ['createPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPost'],
    mutationFn: (rawData: MappedCreatePlatformBankAccountsInput) =>
      createPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPost(
        mapCreatePlatformBankAccountsInput(rawData),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['platform-bank-accounts'] });
    },
    ...options,
  });
};
