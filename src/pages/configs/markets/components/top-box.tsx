import type { DetailsConfigFormValues } from '../schema';

import { SquarePen } from 'lucide-react';
import { type FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Box, Button, IconButton, Paper, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { RHFEnumSwitchWrapper } from 'src/components/rhf-enum-switch-wrapper';
import { toast } from 'src/components/snackbar';
import { TChip } from 'src/components/translated-chip';
import { BooleanChipMapper } from 'src/constants/chips';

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
          {imageRender(logoUrl)}
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'Bold',
            }}
          >
            {`${baseCurrency}${' '}/${' '}${quoteCurrency}`}
          </Typography>
          {!mode ? (
            <TChip {...BooleanChipMapper[`${isActive}`]} />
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
