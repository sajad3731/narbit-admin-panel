import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assessConsentDocumentApiV1AdminUsersUserUuidKycConsentDocumentPatch } from 'src/api/generated/api';

import {
  mapAssessCommitmentInput,
  type MappedAssessCommitmentInput,
} from '../mappers/assess-commitment.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedAssessCommitmentInput,
  context: unknown
) => void;

type UseAssessCommitmentOptions = Omit<
  UseMutationOptions<void, any, MappedAssessCommitmentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useAssessCommitment = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseAssessCommitmentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedAssessCommitmentInput, unknown>({
    mutationKey: ['assessConsentDocumentApiV1AdminUsersUserUuidKycConsentDocumentPatch'],
    mutationFn: (rawData: MappedAssessCommitmentInput) => {
      const { userUuid, data } = mapAssessCommitmentInput(rawData);
      return assessConsentDocumentApiV1AdminUsersUserUuidKycConsentDocumentPatch(
        userUuid,
        data,
        signal
      );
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
