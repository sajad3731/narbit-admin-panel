import type { StackProps } from '@mui/material';
import type { CurrencyType } from 'src/api/generated/api';

export interface ShowCurrencyWithLogoProps {
  url?: string | null;
  name?: string | null;
  code?: CurrencyType | string | null;
  stackProps?: StackProps;
  maxSize?: number;
}
