import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Select
          name="bank"
          label={t('bank')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map((item, index) => (
            <option key={`latest mock select - ${item.value + index}`} value={item.value}>
              {item.label}
            </option>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ md: 3 }} display={{ xs: 'none', md: 'inline-grid' }} />
      {/* -------- Left Section -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>{leftSection}</Grid>
    </Grid>
  );
};
