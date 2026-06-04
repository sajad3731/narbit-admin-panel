import type { UseMutationOptions } from '@tanstack/react-query';
import type { UpdatePlatformBankAccountConfigRestInputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updatePlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdatePlatformBankAccountsInput,
  type MappedUpdatePlatformBankAccountsInput,
} from '../mappers/update-platform-bank-accounts.mapper';

type OnSuccessCallback = (
  data: UpdatePlatformBankAccountConfigRestInputDTOV1,
  variables: MappedUpdatePlatformBankAccountsInput,
  context: unknown
) => void;

type UseUpdatePlatformBankAccountsOptions = Omit<
  UseMutationOptions<
    UpdatePlatformBankAccountConfigRestInputDTOV1,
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
    UpdatePlatformBankAccountConfigRestInputDTOV1,
    any,
    MappedUpdatePlatformBankAccountsInput,
    unknown
  >({
    mutationKey: [
      'updatePlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidPut',
    ],
    mutationFn: (rawData: MappedUpdatePlatformBankAccountsInput) => {
      const { id, ...data } = mapUpdatePlatformBankAccountsInput(rawData);
      return updatePlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidPut(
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
