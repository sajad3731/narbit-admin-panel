import { useSearchCoinFaqsApiV1AdminContentFaqsGet } from 'src/api/generated/api';

import {
  mapCoinFaq,
  mapSearchFaqsInput,
  type MappedSearchFaqsInput,
} from '../mappers/search-faqs.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchCoinFaqsApiV1AdminContentFaqsGet>;

export const useSearchFaqs = (params?: MappedSearchFaqsInput, options?: OriginalQueryOptions[1]) =>
  useSearchCoinFaqsApiV1AdminContentFaqsGet(params ? mapSearchFaqsInput(params) : undefined, {
    query: {
      queryKey: ['content-faqs', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinFaq) ?? [],
      }),
    },
  });
