import { useMemo } from 'react';

import { useDebounce } from 'minimal-shared/hooks';
import { useWatch, type Control, type FieldValues, type Path } from 'react-hook-form';

import type { DetectSearchResult, SearchConfig } from 'src/utils/search-detector';
import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useSearchDetector } from './use-search-detector';
import type { UseTableReturn } from 'src/components/table';

// ─────────────────────────────────────────────────────────────────────────────

// Outside the function — stable empty config reference
const EMPTY_SEARCH_CONFIG: SearchConfig<string> = { fields: [] };

// ─────────────────────────────────────────────────────────────────────────────

export interface UseTableSearchParamsOptions<
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  TParams extends object,
  TFormValues extends FieldValues,
  TSearchKey extends string,
> {
  control: Control<TFormValues>;
  /**
   * The form field that holds the search string.
   * Omit entirely for filter-only forms that have no search input.
   */
  searchField?: Path<TFormValues>;
  /**
   * Required when searchField is provided, omit otherwise.
   */
  searchConfig?: SearchConfig<TSearchKey>;
  filterFields?: Path<TFormValues>[];
  table: UseTableReturn;
  debounceMs?: number;
}

// ─────────────────────────────────────────────────────────────────────────────

function searchResultToParams<TKey extends string>(
  result: DetectSearchResult<TKey> | null
): Partial<Record<TKey, string>> {
  if (!result) return {};

  if (result.mode === 'single') {
    return { [result.key]: result.value } as Partial<Record<TKey, string>>;
  }

  return Object.fromEntries(result.keys.map((k) => [k, result.value])) as Partial<
    Record<TKey, string>
  >;
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Owns all form subscriptions, debounce, search detection, and param assembly
 * for a table page — one call replaces all of: useWatch × N, useDebounce,
 * useSearchDetector, two useMemos, and cleanEmptyParams.
 *
 * @example
 * const params = useTableSearchParams<MappedSearchFeaturesInput, FormValues>({
 *   control:      methods.control,
 *   searchField:  'search',
 *   filterFields: ['badges', 'displayTypes'],
 *   searchConfig: featuresSearchConfig,
 *   table,
 * });
 */
export function useTableSearchParams<
  TParams extends object,
  TFormValues extends FieldValues,
  TSearchKey extends string = Extract<keyof TParams, string>,
>({
  control,
  searchField,
  filterFields = [],
  searchConfig = EMPTY_SEARCH_CONFIG as unknown as SearchConfig<TSearchKey>,
  table,
  debounceMs = 600,
}: UseTableSearchParamsOptions<TParams, TFormValues, TSearchKey>): TParams {
  // useWatch must be called unconditionally (Rules of Hooks).
  // When searchField is absent we pass '' as the path — the form has no such
  // field so useWatch returns undefined, and we short-circuit to '' below.
  const rawSearch = useWatch({
    control,
    name: (searchField ?? '') as Path<TFormValues>,
  });

  const debouncedSearch = useDebounce((searchField ? (rawSearch as string) : '') ?? '', debounceMs);

  const detectedSearch = useSearchDetector<TSearchKey>(debouncedSearch, searchConfig);

  const filterValues = useWatch({ control, name: filterFields }) as unknown[];

  const { page, rowsPerPage, order, orderBy } = table;

  return useMemo(() => {
    const filtersObj = Object.fromEntries(filterFields.map((field, i) => [field, filterValues[i]]));

    return cleanEmptyParams({
      page,
      rowsPerPage,
      order,
      orderBy,
      ...filtersObj,
      ...searchResultToParams(detectedSearch),
    } as unknown as TParams) as TParams;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, order, orderBy, detectedSearch, filterValues]);
}
