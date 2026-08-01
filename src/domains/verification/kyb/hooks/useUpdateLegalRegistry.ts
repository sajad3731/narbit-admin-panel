import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userUpdateLegalIdentityRegistry } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';
import {
  mapUpdateLegalRegistryInput,
  type MappedUpdateLegalRegistryInput,
} from '../mappers/legal-registry.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedUpdateLegalRegistryInput,
  context: unknown
) => void;

type UseUpdateLegalRegistryOptions = Omit<
  UseMutationOptions<void, any, MappedUpdateLegalRegistryInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * The only write path for registry fields — Jibit lookup results never persist
 * on their own, the admin has to submit them through this endpoint.
 */
export const useUpdateLegalRegistry = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateLegalRegistryOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedUpdateLegalRegistryInput, unknown>({
    mutationKey: ['userUpdateLegalIdentityRegistry'],
    mutationFn: (rawData: MappedUpdateLegalRegistryInput) => {
      const { legalIdentityUuid, data } = mapUpdateLegalRegistryInput(rawData);
      return userUpdateLegalIdentityRegistry(legalIdentityUuid, data, signal);
    },
    onSuccess: (data, variables, context) => {
      // The company name is shown both in the request dialog and the table row.
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.lists() });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
