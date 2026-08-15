import { useApiRouterTypeUSERGetKycRejectionTypes } from '@/api/generated/api';

export type OriginalQueryOptions = Parameters<typeof useApiRouterTypeUSERGetKycRejectionTypes>;

/**
 * The endpoint returns the reasons keyed by code; the UI only ever renders them
 * as a list, so the flattening happens once here instead of in every consumer.
 */
export const useRejectionReasons = (options?: OriginalQueryOptions[0]) =>
  useApiRouterTypeUSERGetKycRejectionTypes({
    query: {
      ...options?.query,
      select: (data) => Object.values(data),
    },
  });
