import type { StackProps, TypographyProps } from '@mui/material';

export interface ShowCurrencyProps {
  value?: string | number | null;
  currencyType?: string;
  stackProps?: StackProps;
  typographyProps?: TypographyProps;
  isLoading?: boolean;
}
