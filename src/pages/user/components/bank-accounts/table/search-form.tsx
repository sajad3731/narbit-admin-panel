import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useBankAccountsConfigs } from 'src/domains/bank-account/hooks/useBankAccountsConfigs';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  const { data, isFetching } = useBankAccountsConfigs();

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
        <Field.Select name="bank" label={t('bank')} disabled={isFetching}>
          <option value="" style={{ display: 'none' }} />
          {data?.map(({ name, code }, index) => (
            <option
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`bank accounts configs - ${code + index}`}
              value={code}
            >
              {name}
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
