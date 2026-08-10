import type { TypographyProps } from '@mui/material/Typography';
import type { ReactNode } from 'react';

export interface DetailRowProps {
  label: string;
  value?: ReactNode | string | number | null;
  typographyProps?: TypographyProps;
}
