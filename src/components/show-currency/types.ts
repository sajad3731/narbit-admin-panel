import type { StackProps, TypographyProps } from '@mui/material';

export interface ShowCurrencyProps {
  value?: string | number | null;
  currencyType?: string;
  stackProps?: StackProps;
  typographyProps?: TypographyProps;
  isLoading?: boolean;
  /** Render the figure in Persian digits — off by default, so every other caller is unaffected. */
  persianDigits?: boolean;
}
