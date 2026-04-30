import type {
  BankAccountOutputDTOV1,
  CreateBankAccountRestInputDTOV1,
} from 'src/api/generated/api';

import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';

import { createBankAccountApiV1AdminBankAccountsPost } from 'src/api/generated/api';

import {
  mapAddBankAccountInput,
  type MappedAddBankAccountInput,
} from '../mappers/add-bank-account.mapper';

type OnSuccessCallback = (
  data: BankAccountOutputDTOV1,
  variables: MappedAddBankAccountInput,
  context: unknown
) => void;

type UseCreateBankAccountOptions = Omit<
  UseMutationOptions<BankAccountOutputDTOV1, any, MappedAddBankAccountInput, unknown>,
  'mutationFn'
>;

export const useCreateBankAccount = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateBankAccountOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<BankAccountOutputDTOV1, any, MappedAddBankAccountInput, unknown>({
    mutationKey: ['createBankAccountApiV1AdminBankAccountsPost'],
    mutationFn: (rawData: MappedAddBankAccountInput) => {
      const mappedData: CreateBankAccountRestInputDTOV1 = mapAddBankAccountInput(rawData);
      return createBankAccountApiV1AdminBankAccountsPost(mappedData, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({
        queryKey: ['searchUsersApiV1AdminUsersGet'],
      });
    },
    ...options,
  });
};
