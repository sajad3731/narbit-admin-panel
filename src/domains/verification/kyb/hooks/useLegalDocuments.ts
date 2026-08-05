import { useUserGetLegalDocuments } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

type OriginalQueryOptions = Parameters<typeof useUserGetLegalDocuments>;

/**
 * Documents come back ready to render (`document_type` / `file_name` / `url`),
 * so the response passes through unmapped.
 */
export const useLegalDocuments = (
  legalIdentityUuid?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useUserGetLegalDocuments(legalIdentityUuid ?? '', {
    query: {
      enabled: !!legalIdentityUuid,
      queryKey: kybKeys.documents(legalIdentityUuid),
      ...options?.query,
      select: (data) => data,
    },
  });
