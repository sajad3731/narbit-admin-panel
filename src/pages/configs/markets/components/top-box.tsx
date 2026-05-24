import type { DetailsConfigFormValues } from '../schema';

import { type FC } from 'react';
import { SquarePen } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Box, Paper, Stack, Button, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

export interface MarketConfigsTopBoxProps {
  mode?: 'CREATE' | 'EDIT' | null;
  baseCurrency?: string;
  quoteCurrency?: string;
  onCancel?: () => void;
  onEdit?: () => void;
  isSubmitting?: boolean;
}

export const MarketConfigsTopBox: FC<MarketConfigsTopBoxProps> = ({
  mode,
  baseCurrency,
  quoteCurrency,
  onCancel,
  onEdit,
  isSubmitting,
}) => {
  const { t } = useTranslate();

  const { control } = useFormContext<DetailsConfigFormValues>();

  const statusValue = useWatch({ control, name: 'status' });
  const isConfigActive = statusValue === 'ACTIVE';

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
          {imageRender()}
          <Typography variant="body1" fontWeight="Bold">
            {`${baseCurrency}${' '}/${' '}${quoteCurrency}`}
          </Typography>
          {mode && (
            <Stack
              alignItems="center"
              justifyContent="center"
              pr={1}
              bgcolor={isConfigActive ? 'success.lighter' : 'action.hover'}
              borderRadius={1}
            >
              <Field.Switch
                name="status"
                label={t(isConfigActive ? 'active' : 'not-active')}
                slotProps={{
                  controlLabel: {
                    typography: {
                      sx: {
                        color: isConfigActive ? 'success.main' : 'action.disable',
                      },
                    },
                  },
                  switch: {
                    name: t(isConfigActive ? 'active' : 'not-active'),
                    size: 'small',
                    color: isConfigActive ? 'success' : 'default',
                    disabled: isSubmitting,
                  },
                }}
              />
            </Stack>
          )}
        </Stack>
        <Stack direction="row" gap={1} alignItems="center" justifyContent="center">
          {actionsRender()}
        </Stack>
      </Stack>
    </Paper>
  );
};
