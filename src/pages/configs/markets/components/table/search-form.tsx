import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';
import { MARKET_CONFIGS_STATUS } from '@/constants/selects';

import { Field } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { defaultValues, type FormValues } from '../../schema';
import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  const { control, reset } = useFormContext<FormValues>();
  // const searchValue = useWatch({ control, name: 'search' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'start',
        p: 2,
      }}
    >
      {/* -------- Base currency -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CurrenciesAutoComplete name="baseCurrency" />
      </Grid>
      {/* -------- status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }} className="ss02">
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="status" sx={{ display: 'none' }} />
          {MARKET_CONFIGS_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={statusValue === value}
              tabIndex={index}
              key={`status id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Actions -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={() => {
            reset(defaultValues);
          }}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
      {/* -------- Modal -------- */}
      <Can perm={PERM.createOtcMarketConfigApiV1AdminOtcMarketConfigsPost}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Button
            fullWidth
            variant="text"
            size="large"
            onClick={onCreate}
            sx={{ mt: 0.5 }}
            startIcon={<CirclePlus strokeWidth={1} size={16} />}
          >
            {t('create-new-market')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
