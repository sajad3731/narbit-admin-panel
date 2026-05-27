import { useGetKycRejectionTypesApiV1AdminConfigsKycRejectionTypesGet } from 'src/api/generated/api';

export type OriginalQueryOptions = Parameters<
  typeof useGetKycRejectionTypesApiV1AdminConfigsKycRejectionTypesGet
>;

export const useRejectionReasons = (options?: OriginalQueryOptions[0]) =>
  useGetKycRejectionTypesApiV1AdminConfigsKycRejectionTypesGet({
    query: {
      ...options?.query,
      select: (data) => data,
    },
  });
