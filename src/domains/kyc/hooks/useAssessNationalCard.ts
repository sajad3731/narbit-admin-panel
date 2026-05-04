import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assessNationalCardApiV1AdminUsersUserUuidKycNationalCardPatch } from 'src/api/generated/api';

import {
  mapAssessNationalCardInput,
  type MappedAssessNationalCardInput,
} from '../mappers/assess-national-card.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedAssessNationalCardInput,
  context: unknown
) => void;

type UseAssessNationalCardOptions = Omit<
  UseMutationOptions<void, any, MappedAssessNationalCardInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useAssessNationalCard = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseAssessNationalCardOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedAssessNationalCardInput, unknown>({
    mutationKey: ['assessNationalCardApiV1AdminUsersUserUuidKycNationalCardPatch'],
    mutationFn: (rawData: MappedAssessNationalCardInput) => {
      const { userUuid, data } = mapAssessNationalCardInput(rawData);
      return assessNationalCardApiV1AdminUsersUserUuidKycNationalCardPatch(userUuid, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'https://beta-backoffice.devnar.surf/api/v1/admin/kyc/requests',
      });
    },
    ...options,
  });
};
