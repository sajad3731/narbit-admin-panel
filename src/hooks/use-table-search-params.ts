import { useEffect, useMemo, useState } from 'react';

import { useWatch, type Control, type FieldValues, type Path } from 'react-hook-form';

import type { DetectSearchResult, SearchConfig } from '@/utils/search';
import { cleanEmptyParams } from '@/utils/params';

import { useSearchDetector } from './use-search-detector';
import { useResetPageOnChange } from './use-reset-page-on-change';
import type { UseTableReturn } from '@/components/table';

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
  /**
   * The page's table. Omit for lists that page themselves — an infinite scroll
   * carries its own page param — so the result holds search and filters only.
   */
  table?: UseTableReturn;
  debounceMs?: number;
}

// ─────────────────────────────────────────────────────────────────────────────

/** Reads a (possibly dotted) form path out of a values object. */
function readPath(values: unknown, path: string): string {
  const raw = path
    .split('.')
    .reduce<any>((acc, key) => (acc == null ? acc : acc[key]), values as any);

  return typeof raw === 'string' ? raw : '';
}

/**
 * Debounced search value that does NOT re-render on every keystroke.
 *
 * `useWatch` would re-render the whole table page per character — and with it
 * the RHF context provider, so every `Field.*` (date pickers included) and
 * every table row re-renders too. Subscribing outside of render means the page
 * only re-renders when the debounced value actually changes, i.e. exactly when
 * a new query is about to fire.
 */
function useDebouncedFieldValue<TFormValues extends FieldValues>(
  control: Control<TFormValues>,
  name: Path<TFormValues> | undefined,
  debounceMs: number
): string {
  const [value, setValue] = useState(() => (name ? readPath(control._formValues, name) : ''));

  useEffect(() => {
    if (!name) {
      setValue('');
      return undefined;
    }

    let timer: ReturnType<typeof setTimeout>;

    // Sync immediately with whatever the field holds right now — the field may
    // have been reset/hydrated between renders of this effect.
    setValue(readPath(control._formValues, name));

    const unsubscribe = control._subscribe({
      name,
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(timer);
        timer = setTimeout(() => setValue(readPath(values, name)), debounceMs);
      },
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [control, name, debounceMs]);

  return value;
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
  const debouncedSearch = useDebouncedFieldValue(control, searchField, debounceMs);

  const detectedSearch = useSearchDetector<TSearchKey>(debouncedSearch, searchConfig);

  const filterValues = useWatch({ control, name: filterFields }) as unknown[];

  // A new search or filter is a new result set, which starts from its first page.
  useResetPageOnChange(table, [debouncedSearch, filterValues]);

  const { page, rowsPerPage, order, orderBy } = table ?? ({} as Partial<UseTableReturn>);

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
