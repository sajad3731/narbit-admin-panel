import { type FC } from 'react';
import { Menu } from 'lucide-react';

import { Stack, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

export interface ProviderItemProps {
  mode: 'EDIT';
  name?: string | null;
  isActive?: boolean;
  //   priceMultiplier?: string | number;
}

export const ProviderItem: FC<ProviderItemProps> = ({ mode, name, isActive }) => {
  const { t } = useTranslate('common');

  //   const { control } = useFormContext();

  //   const isActive = useWatch({ control, name: 'priceMultiplier' });

  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between">
      <Field.Text
        disabled={mode !== 'EDIT'}
        name="priceMultiplier"
        label={t('price-multiplier')}
        sx={{ width: 170 }}
        size="small"
      />
      <Stack direction="row" alignItems="center" gap={1}>
        {mode && (
          <Stack
            alignItems="center"
            justifyContent="center"
            pr={1}
            bgcolor={isActive ? 'success.lighter' : 'action.hover'}
            borderRadius={1}
          >
            <Field.Switch
              name="isActive"
              label={t(isActive ? 'active' : 'not-active')}
              slotProps={{
                controlLabel: {
                  typography: {
                    sx: {
                      color: isActive ? 'success.main' : 'action.disable',
                    },
                  },
                },
                switch: {
                  name: t(isActive ? 'active' : 'not-active'),
                  size: 'small',
                  color: isActive ? 'success' : 'default',
                  // disabled: isProcessing,
                },
              }}
            />
          </Stack>
        )}
        <Typography pl={1}>{name}</Typography>
        <IconButton disableRipple disableTouchRipple onClick={() => {}}>
          <Menu />
        </IconButton>
      </Stack>
    </Stack>
  );
};
