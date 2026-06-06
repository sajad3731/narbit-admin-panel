import type { DetailsConfigFormValues } from '../schema';

import { type FC } from 'react';
import { SquarePen } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Box, Chip, Paper, Stack, Button, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { RHFEnumSwitchWrapper } from 'src/components/rhf-enum-switch-wrapper';

export interface MarketConfigsTopBoxProps {
  mode?: 'CREATE' | 'EDIT' | null;
  baseCurrency?: string;
  logoUrl?: string;
  quoteCurrency?: string;
  onCancel?: () => void;
  onEdit?: () => void;
  isSubmitting?: boolean;
}

export const MarketConfigsTopBox: FC<MarketConfigsTopBoxProps> = ({
  mode,
  baseCurrency,
  logoUrl,
  quoteCurrency,
  onCancel,
  onEdit,
  isSubmitting,
}) => {
  const { t } = useTranslate();
  const { t: m_t } = useTranslate('messages');

  const { control } = useFormContext<DetailsConfigFormValues>();

  const statusValue = useWatch({ control, name: 'status' });
  const provisions = useWatch({ control, name: 'provisions' });
  const isActive = statusValue === 'ACTIVE';

  const hasActiveProvision = Boolean(provisions?.some((item) => item?.status === 'ACTIVE'));

  const imageRender = (imageSrc?: string) =>
    imageSrc ? (
      <Box sx={{ width: 24, height: 24, borderRadius: '50%', overflow: 'hidden' }}>
        <img
          src={imageSrc}
          alt=""
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
          }}
        />
      </Box>
    ) : (
      <Iconify icon="custom:code-sandbox" fill="transparent" />
    );

  const actionsRender = () => {
    switch (mode) {
      case 'CREATE':
        return (
          <>
            <Button variant="contained" onClick={onCancel} disabled={isSubmitting}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="outlined" loading={isSubmitting}>
              {t('create-market')}
            </Button>
          </>
        );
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
          <IconButton onClick={onEdit}>
            <SquarePen strokeWidth={1} />
          </IconButton>
        );
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction={mode ? { xs: 'column', sm: 'row' } : 'row'}
        alignItems="center"
        justifyContent="space-between"
        gap={4}
      >
        <Stack direction="row" gap={1} alignItems="center" justifyContent="center">
          {imageRender(logoUrl)}
          <Typography variant="body1" fontWeight="Bold">
            {`${baseCurrency}${' '}/${' '}${quoteCurrency}`}
          </Typography>
          {!mode ? (
            <Chip
              size="small"
              label={t(isActive ? 'active' : 'not-active')}
              color={isActive ? 'success' : 'default'}
            />
          ) : (
            <RHFEnumSwitchWrapper
              name="status"
              activeEnum="ACTIVE"
              inactiveEnum="INACTIVATED_BY_ADMIN"
              activeLabel={t('active')}
              inactiveLabel={t('not-active')}
              onBeforeChange={(nextValue) => {
                if (nextValue === 'ACTIVE' && !hasActiveProvision) {
                  toast.error(m_t('configs.market.activation-requires-active-provision'));
                  return false;
                }
                return undefined;
              }}
            />
          )}
        </Stack>
        <Stack direction="row" gap={1} alignItems="center" justifyContent="center">
          {actionsRender()}
        </Stack>
      </Stack>
    </Paper>
  );
};
