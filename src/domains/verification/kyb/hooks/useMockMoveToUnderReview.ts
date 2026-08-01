import type { UseMutationOptions } from '@tanstack/react-query';
import type { GetLegalIdentityDetailOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { LegalIdentityStatusType } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

export interface MappedMoveToUnderReviewInput {
  id: string;
}

type OnSuccessCallback = (
  data: void,
  variables: MappedMoveToUnderReviewInput,
  context: unknown
) => void;

type UseMockMoveToUnderReviewOptions = Omit<
  UseMutationOptions<void, any, MappedMoveToUnderReviewInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * ⚠️ PLACEHOLDER — there is no endpoint yet for
 * PROOF_UPLOAD_REQUIRED → UNDER_REVIEW.
 *
 * The documents dialog's «ذخیره» has to advance the request, so until the
 * backend ships that endpoint this fakes the transition **client-side only**:
 * it writes UNDER_REVIEW into the cached detail instead of calling the API. The
 * request dialog reads its step from that cache, so the flow continues into the
 * activation step — but a refetch (or a reload) drops back to the real,
 * unchanged server status.
 *
 * TODO(kyb): replace the body with the real mutation once the endpoint exists —
 * `userUpdateLegalIdentityStatusToUnderReview(id)` — and swap the manual
 * `setQueryData` for the usual `invalidateQueries(detail + lists)`, exactly like
 * `useRequestProofUpload`. The call sites stay unchanged.
 */
export const useMockMoveToUnderReview = (
  onSuccess?: OnSuccessCallback,
  options?: UseMockMoveToUnderReviewOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedMoveToUnderReviewInput, unknown>({
    mutationKey: ['mockMoveLegalIdentityToUnderReview'],
    mutationFn: async () => {
      // No request — the endpoint does not exist yet.
    },
    onSuccess: (data, variables, context) => {
      // Patch rather than invalidate: invalidating would refetch the untouched
      // server status and undo the simulated transition.
      queryClient.setQueryData<GetLegalIdentityDetailOutputDTOV1>(
        kybKeys.detail(variables.id),
        (detail) => detail && { ...detail, status_type: LegalIdentityStatusType.UNDER_REVIEW }
      );
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
