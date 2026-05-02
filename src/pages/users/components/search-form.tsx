import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL, LATEST_MOCK, ACCOUNT_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'space-between' }}
      p={2}
      gap={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>

      {/* -------- Latest -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Field.Select
          name="latest"
          label={t('latest')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {LATEST_MOCK.map((item, index) => (
            <option key={`latest mock select - ${item.value + index}`} value={item.value}>
              {item.label}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Account Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Field.Select
          name="accountStatus"
          label={t('account-status')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {ACCOUNT_STATUS.map((item, index) => (
            <option key={`account status select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- User Level -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Field.Select
          name="userLevel"
          label={t('user-level')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map((item, index) => (
            <option key={`account status select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Created At -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }} className="ss02">
        <Field.DatePicker
          name="createdAtFrom"
          label={t('registration-date')}
          format="yyyy/MM/dd"
          disableFuture
          closeOnSelect
        />
      </Grid>
    </Grid>
  );
};
