import { useContentSearchCoinFaqs } from '@/api/generated/api';

import {
  mapCoinFaq,
  mapSearchFaqsInput,
  type MappedSearchFaqsInput,
} from '../mappers/search-faqs.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchCoinFaqs>;

export const useSearchFaqs = (params?: MappedSearchFaqsInput, options?: OriginalQueryOptions[1]) =>
  useContentSearchCoinFaqs(params ? mapSearchFaqsInput(params) : undefined, {
    query: {
      queryKey: ['content-faqs', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinFaq) ?? [],
      }),
    },
  });
