import type { RHFAutocompleteProps } from '../hook-form';

export interface CurrenciesAutoCompleteProps extends Omit<RHFAutocompleteProps, 'options'> {
  options?: RHFAutocompleteProps['options'] | null;
  showOnlyQuote?: boolean;
  /**
   * Turns the field into a multi-select: the form value becomes an array of
   * `valueKey`s (`code` by default) and picks are shown as chips in the input.
   */
  multiple?: boolean;
}
