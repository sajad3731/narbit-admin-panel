import type {
  BankAccountOutputDTOV1,
  CreateBankAccountRestInputDTOV1,
} from 'src/api/generated/api';

import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';

import {
  createBankAccountApiV1AdminBankAccountsPost,
  getSearchBankAccountsApiV1AdminBankAccountsGetQueryKey,
} from 'src/api/generated/api';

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
      // Refresh the bank-accounts table. The list is keyed by the generated
      // endpoint key (not a user key), so a params-less prefix matches every
      // page/filter variation for the account that was just added.
      queryClient.invalidateQueries({
        queryKey: getSearchBankAccountsApiV1AdminBankAccountsGetQueryKey(),
      });
    },
    ...options,
  });
};
