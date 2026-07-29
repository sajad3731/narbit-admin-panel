import { useContentGetCoinFaq } from '@/api/generated/api';

import { mapCoinFaq } from '../mappers/search-faqs.mapper';

export type OriginalQueryOptions = Parameters<typeof useContentGetCoinFaq>;

export const useFaq = (id?: OriginalQueryOptions[0] | null, options?: OriginalQueryOptions[1]) =>
  useContentGetCoinFaq(id || '', {
    query: {
      queryKey: ['content-faqs', 'faq', id],
      ...options?.query,
      select: (data) => mapCoinFaq(data),
      enabled: Boolean(id),
    },
  });
