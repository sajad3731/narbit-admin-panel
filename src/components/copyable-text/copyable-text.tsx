import type { FC } from 'react';
import type { CopyableTextProps } from './types';

import { Box } from '@mui/material';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

export const CopyableText: FC<CopyableTextProps> = ({ text, children }) => {
  const { t: m } = useTranslate('messages');

  const handleCopy = async () => {
    if (!text) return;
    try {
      if (typeof text === 'number') {
        await navigator.clipboard.writeText(text.toString());
      } else {
        await navigator.clipboard.writeText(text);
      }

      toast.success(m('common.copy-success'));
    } catch (err) {
      console.error('Failed to copy: ', err);
      toast.error(m('common.copy-failed'));
    }
  };

  if (!text) return <>-</>;

  return (
    <Box component="div" onClick={handleCopy} sx={{ cursor: 'pointer' }}>
      {children}
    </Box>
  );
};
