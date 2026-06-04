import type { TranslatedChipProps } from './types';

import { type FC } from 'react';

import Chip from '@mui/material/Chip';

import { useTranslate } from 'src/locales';

export const TranslatedChip: FC<TranslatedChipProps> = (chipProps) => {
  const { t } = useTranslate();

  const label = typeof chipProps.label === 'string' ? t(chipProps.label) : chipProps.label;

  return <Chip {...chipProps} label={label} />;
};
