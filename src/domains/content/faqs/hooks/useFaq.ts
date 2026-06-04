import { useGetCoinFaqApiV1AdminContentFaqsFaqUuidGet } from 'src/api/generated/api';

import { mapCoinFaq } from '../mappers/search-faqs.mapper';

export type OriginalQueryOptions = Parameters<typeof useGetCoinFaqApiV1AdminContentFaqsFaqUuidGet>;

export const useFaq = (id?: OriginalQueryOptions[0] | null, options?: OriginalQueryOptions[1]) =>
  useGetCoinFaqApiV1AdminContentFaqsFaqUuidGet(id || '', {
    query: {
      queryKey: ['content-faqs', 'faq', id],
      ...options?.query,
      select: (data) => mapCoinFaq(data),
      enabled: Boolean(id),
    },
  });
