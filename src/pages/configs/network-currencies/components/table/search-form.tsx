import type { FC } from 'react';
import type { FormValues } from '../../schema';

import { CirclePlus } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { VIRTUAL_MACHINE_TYPE } from '@/constants/selects';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<FormValues>();

  const virtualMachineValue = useWatch({ control, name: 'virtualMachineType' });

  return (
    <Stack direction="column" sx={{ gap: 2, p: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        {t('network-currencies.cryptocurrencies')}
      </Typography>

      <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        {/* -------- search -------- */}
        <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
          <Field.Text name="search" label={t('search')} fullWidth clearable />
        </Grid>
        {/* -------- network -------- */}
        <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
          <Field.Select name="virtualMachineType" fullWidth label={t('network')} clearable>
            <MenuItem value="" sx={{ display: 'none' }} />
            {VIRTUAL_MACHINE_TYPE.map(({ label, value }, index) => (
              <MenuItem
                disabled={virtualMachineValue === value}
                tabIndex={index}
                key={`virtual machine select - ${value + index}`}
                value={value}
              >
                {t(label)}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
        <Grid size={{ xs: 0, xl: 3 }} sx={{ display: { xs: 'none', xl: 'inline-grid' } }} />
        <Grid size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
          <Can perm={PERM.cryptoCreateNetworkCurrencyConfig}>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              onClick={onCreate}
              startIcon={<CirclePlus strokeWidth={1.5} size={18} />}
              sx={{ flexShrink: 0 }}
            >
              {t('network-currencies.new-cryptocurrency')}
            </Button>
          </Can>
        </Grid>
      </Grid>
    </Stack>
  );
};
