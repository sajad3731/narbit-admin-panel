import { useMemo } from 'react';

import { detectSearchType, type SearchConfig } from 'src/utils/search-detector';

export function useSearchDetector<TApiKey extends string>(
  searchValue: string,
  config: SearchConfig<TApiKey>
) {
  return useMemo(() => detectSearchType(searchValue, config), [searchValue, config]);
}
