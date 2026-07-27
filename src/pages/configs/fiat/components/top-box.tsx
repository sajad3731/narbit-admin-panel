import type { FC, MouseEventHandler } from 'react';

import { SquarePen } from 'lucide-react';

import { Button, IconButton, Paper, Stack, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

export interface FiatConfigsTopBoxProps {
  mode?: 'CREATE' | 'EDIT' | null;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
  // onSubmit?: MouseEventHandler<HTMLButtonElement>;
  isSubmitting?: boolean;
}

export const FiatConfigsTopBox: FC<FiatConfigsTopBoxProps> = ({
  mode,
  onCancel,
  onEdit,
  // onSubmit,
  isSubmitting,
}) => {
  const { t } = useTranslate();

  const actionsRender = () => {
    switch (mode) {
      case 'CREATE':
        // eslint-disable-next-line react/jsx-no-useless-fragment
        return <></>;
      case 'EDIT':
        return (
          <>
            <Button variant="contained" onClick={onCancel} disabled={isSubmitting}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="outlined" loading={isSubmitting}>
              {t('save-changes')}
            </Button>
          </>
        );
      default:
        return (
          <Can perm={PERM.updateFiatConfigApiV1AdminFiatConfigsFiatConfigUuidPut}>
            <IconButton onClick={onEdit}>
              <SquarePen strokeWidth={1} />
            </IconButton>
          </Can>
        );
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={mode ? { xs: 'column', sm: 'row' } : 'row'}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <Stack
          direction="row"
          sx={{
            gap: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Iconify icon="custom:toman" width={32} />
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'Bold',
            }}
          >
            {t('toman-settings')}
          </Typography>
        </Stack>
        <Stack
          direction="row"
          sx={{
            gap: 1,
            minHeight: 40,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {actionsRender()}
        </Stack>
      </Stack>
    </Paper>
  );
};
