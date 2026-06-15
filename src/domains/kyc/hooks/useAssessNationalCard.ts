import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assessNationalCardApiV1AdminUsersUserUuidKycNationalCardPatch } from 'src/api/generated/api';

import { userKeys } from 'src/domains/user/user.keys';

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
      // Refresh the KYC-requests table + stats on this page, and any cached
      // user-detail KYC view for the assessed user (kept in the user namespace).
      queryClient.invalidateQueries({ queryKey: ['kyc'] });
      queryClient.invalidateQueries({ queryKey: userKeys.kyc(variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
