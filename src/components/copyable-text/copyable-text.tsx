import type { FC } from 'react';
import type { CopyableTextProps } from './types';

import { Box } from '@mui/material';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

export const CopyableText: FC<CopyableTextProps> = ({ text, children }) => {
  const { t } = useTranslate('common');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('successfully-copied'));
    } catch (err) {
      console.error('Failed to copy: ', err);
      toast.error(t('copy-failed'));
    }
  };

  return (
    <Box component="div" onClick={handleCopy} sx={{ cursor: 'pointer' }}>
      {children}
    </Box>
  );
};
