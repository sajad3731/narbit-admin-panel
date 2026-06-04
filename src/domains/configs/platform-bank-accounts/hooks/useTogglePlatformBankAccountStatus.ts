import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { togglePlatformBankAccountConfigStatusApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidStatusPatch } from 'src/api/generated/api';

import {
  mapTogglePlatformBankAccountsStatusInput,
  type MappedTogglePlatformBankAccountsStatusInput,
} from '../mappers/toggle-platform-bank-accounts-status.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedTogglePlatformBankAccountsStatusInput,
  context: unknown
) => void;

type UseTogglePlatformBankAccountStatusOptions = Omit<
  UseMutationOptions<void, any, MappedTogglePlatformBankAccountsStatusInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useTogglePlatformBankAccountStatus = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseTogglePlatformBankAccountStatusOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<void, any, MappedTogglePlatformBankAccountsStatusInput, unknown>({
    mutationKey: [
      'togglePlatformBankAccountConfigStatusApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidStatusPatch',
    ],
    mutationFn: (rawData: MappedTogglePlatformBankAccountsStatusInput) => {
      const { id, ...data } = mapTogglePlatformBankAccountsStatusInput(rawData);
      return togglePlatformBankAccountConfigStatusApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidStatusPatch(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['platform-bank-accounts'] });
    },
    ...options,
  });
};
