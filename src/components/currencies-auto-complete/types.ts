import type { RHFAutocompleteProps } from '../hook-form';

export interface CurrenciesAutoCompleteProps extends Omit<RHFAutocompleteProps, 'options'> {
  options?: RHFAutocompleteProps['options'] | null;
  showOnlyQuote?: boolean;
}
