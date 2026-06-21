import type { StackProps, TypographyProps } from '@mui/material';
import type { CurrencyType } from '@/api/generated/api';

export interface ShowWithLogoProps {
  url?: string | null;
  name?: string | null;
  code?: CurrencyType | string | null;
  stackProps?: StackProps;
  maxSize?: number;
  typographyProps?: TypographyProps;
}
