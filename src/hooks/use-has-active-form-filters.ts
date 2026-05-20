import { useMemo } from 'react';
import { useWatch, useFormContext } from 'react-hook-form';

import { hasActiveFormFilters } from 'src/utils/is-form-filters-empty';

export function useHasActiveFormFilters<T extends Record<string, unknown>>(defaults: T) {
  const { control } = useFormContext<T>();
  const values = useWatch({ control }) as T;

  return useMemo(() => hasActiveFormFilters(values ?? defaults, defaults), [values, defaults]);
}
