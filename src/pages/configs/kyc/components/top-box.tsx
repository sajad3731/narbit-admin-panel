import type { FC, MouseEventHandler } from 'react';

import { Info, SquarePen } from 'lucide-react';

import { Paper, Stack, Button, IconButton, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

export interface MarketConfigsTopBoxProps {
  mode?: 'CREATE' | 'EDIT' | null;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
  // onSubmit?: MouseEventHandler<HTMLButtonElement>;
  isSubmitting?: boolean;
}

export const KycLimitationConfigsTopBox: FC<MarketConfigsTopBoxProps> = ({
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
          <Can
            perm={
              PERM.updateKycLimitationConfigApiV1AdminFiatKycLimitationConfigsKycLimitationConfigUuidPut
            }
          >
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
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'Bold',
            }}
          >
            {t('authentication-levels')}
          </Typography>
          <IconButton disabled>
            <Info />
          </IconButton>
        </Stack>
        <Stack
          direction="row"
          sx={{
            gap: 1,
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
