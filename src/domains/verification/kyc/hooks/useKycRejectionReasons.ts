import { useApiRouterTypeUSERGetKycRejectionTypes } from '@/api/generated/api';

export type OriginalQueryOptions = Parameters<typeof useApiRouterTypeUSERGetKycRejectionTypes>;

export const useRejectionReasons = (options?: OriginalQueryOptions[0]) =>
  useApiRouterTypeUSERGetKycRejectionTypes({
    query: {
      ...options?.query,
      select: (data) => data,
    },
  });
