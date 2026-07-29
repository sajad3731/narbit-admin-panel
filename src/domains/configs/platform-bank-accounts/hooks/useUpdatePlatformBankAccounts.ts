import type { UseMutationOptions } from '@tanstack/react-query';
import type { PlatformBankAccountConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatUpdatePlatformBankAccountConfig } from '@/api/generated/api';

import {
  mapUpdatePlatformBankAccountsInput,
  type MappedUpdatePlatformBankAccountsInput,
} from '../mappers/update-platform-bank-accounts.mapper';

type OnSuccessCallback = (
  data: PlatformBankAccountConfigOutputDTOV1,
  variables: MappedUpdatePlatformBankAccountsInput,
  context: unknown
) => void;

type UseUpdatePlatformBankAccountsOptions = Omit<
  UseMutationOptions<
    PlatformBankAccountConfigOutputDTOV1,
    any,
    MappedUpdatePlatformBankAccountsInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdatePlatformBankAccounts = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdatePlatformBankAccountsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<
    PlatformBankAccountConfigOutputDTOV1,
    any,
    MappedUpdatePlatformBankAccountsInput,
    unknown
  >({
    mutationKey: ['fiatUpdatePlatformBankAccountConfig'],
    mutationFn: (rawData: MappedUpdatePlatformBankAccountsInput) => {
      const { id, ...data } = mapUpdatePlatformBankAccountsInput(rawData);
      return fiatUpdatePlatformBankAccountConfig(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['platform-bank-accounts'] });
    },
    ...options,
  });
};
