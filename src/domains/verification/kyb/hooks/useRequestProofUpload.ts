import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userUpdateLegalIdentityStatusToProofUploadRequired } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

export interface MappedRequestProofUploadInput {
  id: string;
}

type OnSuccessCallback = (
  data: void,
  variables: MappedRequestProofUploadInput,
  context: unknown
) => void;

type UseRequestProofUploadOptions = Omit<
  UseMutationOptions<void, any, MappedRequestProofUploadInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Moves the request from WAITING_FOR_ADMIN_CALL to PROOF_UPLOAD_REQUIRED, i.e.
 * the admin has made the call and confirmed the phone check.
 */
export const useRequestProofUpload = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRequestProofUploadOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedRequestProofUploadInput, unknown>({
    mutationKey: ['userUpdateLegalIdentityStatusToProofUploadRequired'],
    mutationFn: ({ id }: MappedRequestProofUploadInput) =>
      userUpdateLegalIdentityStatusToProofUploadRequired(id, signal),
    onSuccess: (data, variables, context) => {
      // Status is a column in the table and a field in the request dialog.
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.lists() });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
