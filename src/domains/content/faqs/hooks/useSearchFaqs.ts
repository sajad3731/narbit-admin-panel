import { useListCoinFaqsApiV1AdminContentFaqsGet } from 'src/api/generated/api';

import {
  mapCoinFaq,
  mapSearchFaqsInput,
  type MappedSearchFaqsInput,
} from '../mappers/search-faqs.mapper';

type OriginalQueryOptions = Parameters<typeof useListCoinFaqsApiV1AdminContentFaqsGet>;

export const useSearchFaqs = (params?: MappedSearchFaqsInput, options?: OriginalQueryOptions[1]) =>
  useListCoinFaqsApiV1AdminContentFaqsGet(params ? mapSearchFaqsInput(params) : undefined, {
    query: {
      queryKey: ['content-faqs', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinFaq) ?? [],
      }),
    },
  });
