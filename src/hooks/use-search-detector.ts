import { useMemo } from 'react';

import {
  detectSearchType,
  type DetectSearchResult,
  type SearchConfig,
} from 'src/utils/search-detector';

export function useSearchDetector<TApiKey extends string>(
  searchValue: string,
  config: SearchConfig<TApiKey>
): DetectSearchResult<TApiKey> {
  return useMemo(() => detectSearchType(searchValue, config), [searchValue, config]);
}
