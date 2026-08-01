import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  NationalIdLookupOutputDTOV1,
  NationalIdLookupRestInputDTOV1,
} from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { userNationalIdLookup } from '@/api/generated/api';

export interface MappedNationalIdLookupInput extends NationalIdLookupRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: NationalIdLookupOutputDTOV1,
  variables: MappedNationalIdLookupInput,
  context: unknown
) => void;

type UseNationalIdLookupOptions = Omit<
  UseMutationOptions<NationalIdLookupOutputDTOV1, any, MappedNationalIdLookupInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Fetches registry data from Jibit. A mutation rather than a query because it
 * is admin-triggered and never cached — the result is only a suggestion until
 * it is submitted through `useUpdateLegalRegistry`, whose input shape it feeds
 * directly.
 */
export const useNationalIdLookup = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseNationalIdLookupOptions
) =>
  useMutation<NationalIdLookupOutputDTOV1, any, MappedNationalIdLookupInput, unknown>({
    mutationKey: ['userNationalIdLookup'],
    mutationFn: ({ id, ...data }: MappedNationalIdLookupInput) =>
      userNationalIdLookup(id, data, signal),
    onSuccess,
    ...options,
  });
