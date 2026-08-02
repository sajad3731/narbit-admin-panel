import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userUpdateLegalIdentityStatusToUnderReview } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

export interface MappedMoveToUnderReviewInput {
  id: string;
}

type OnSuccessCallback = (
  data: void,
  variables: MappedMoveToUnderReviewInput,
  context: unknown
) => void;

type UseMoveToUnderReviewOptions = Omit<
  UseMutationOptions<void, any, MappedMoveToUnderReviewInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Moves the request from PROOF_UPLOAD_REQUIRED to UNDER_REVIEW, i.e. every
 * required document has been uploaded and the admin is ready to match the
 * request to a user account by phone.
 */
export const useMoveToUnderReview = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseMoveToUnderReviewOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedMoveToUnderReviewInput, unknown>({
    mutationKey: ['userUpdateLegalIdentityStatusToUnderReview'],
    mutationFn: ({ id }: MappedMoveToUnderReviewInput) =>
      userUpdateLegalIdentityStatusToUnderReview(id, signal),
    onSuccess: (data, variables, context) => {
      // Status is a column in the table and a field in the request dialog.
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.lists() });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
