import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assessConsentDocumentApiV1AdminUsersUserUuidKycConsentDocumentPatch } from 'src/api/generated/api';

import { userKeys } from 'src/domains/user/user.keys';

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
      // Refresh the KYC-requests table + stats on this page, and any cached
      // user-detail KYC view for the assessed user (kept in the user namespace).
      queryClient.invalidateQueries({ queryKey: ['kyc'] });
      queryClient.invalidateQueries({ queryKey: userKeys.kyc(variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
