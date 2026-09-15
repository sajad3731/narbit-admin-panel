import type { ButtonProps } from '@mui/material';

import { Button, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { toast } from '@/components/snackbar';
import type { FC } from 'react';
import type { FutureActionButtonProps } from './types';

// ----------------------------------------------------------------------

export const FutureActionButton: FC<FutureActionButtonProps> = ({ label, onClick, ...other }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const handleClick: ButtonProps['onClick'] = (event) => {
    toast.info(m('common.api-not-available'));
    onClick?.(event);
  };

  return (
    <Button onClick={handleClick} {...other}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        {label}
        <Label color="info" variant="soft">
          {t('feature-badges.COMING_SOON')}
        </Label>
      </Stack>
    </Button>
  );
};
