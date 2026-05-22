import type { DetailsConfigFormValues } from '../../schema';

import { type FC } from 'react';
import { Menu } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Stack, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

type ProviderItemProps = {
  mode: 'EDIT';
  index: number;
};

export const ProviderItem: FC<ProviderItemProps> = ({ index, mode }) => {
  const { t } = useTranslate('common');

  const { control } = useFormContext<DetailsConfigFormValues>();

  const item = useWatch({
    control,
    name: `provisions.${index}`,
  });

  const isActive = item?.isActive;
  const name = item?.name;

  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between">
      <Field.Text
        disabled={mode !== 'EDIT'}
        name={`provisions.${index}.coefficient`}
        label={t('price-coefficient')}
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
              name={`provisions.${index}.isActive`}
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
