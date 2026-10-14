import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CreatePlatformBankAccountConfigOutputDTOV1 } from '@/api/generated/api';
import { fiatCreatePlatformBankAccountConfig } from '@/api/generated/api';

import {
  mapCreatePlatformBankAccountsInput,
  type MappedCreatePlatformBankAccountsInput,
} from '../mappers/create-platform-bank-accounts.mapper';

type OnSuccessCallback = (
  data: CreatePlatformBankAccountConfigOutputDTOV1,
  variables: MappedCreatePlatformBankAccountsInput,
  context: unknown
) => void;

type UseCreatePlatformBankAccountsOptions = Omit<
  UseMutationOptions<
    CreatePlatformBankAccountConfigOutputDTOV1,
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
    CreatePlatformBankAccountConfigOutputDTOV1,
    any,
    MappedCreatePlatformBankAccountsInput,
    unknown
  >({
    mutationKey: ['fiatCreatePlatformBankAccountConfig'],
    mutationFn: (rawData: MappedCreatePlatformBankAccountsInput) =>
      fiatCreatePlatformBankAccountConfig(mapCreatePlatformBankAccountsInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['platform-bank-accounts'] });
    },
    ...options,
  });
};
