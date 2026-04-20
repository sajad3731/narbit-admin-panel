import type { FC } from 'react';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form, Field } from 'src/components/hook-form';

import {
  FormSchema,
  USER_LEVEL,
  LATEST_MOCK,
  defaultValues,
  ACCOUNT_STATUS,
  type FormValues,
} from './form-helper';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const methods = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  const { control, handleSubmit } = methods;

  const onSubmit = (data: FormValues) => {
    console.log('فرم معتبر است ✅', data);
  };

  return (
    <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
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
              inputLabel: { shrink: true },
            }}
          >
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
              inputLabel: { shrink: true },
            }}
          >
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
              inputLabel: { shrink: true },
            }}
          >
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
            name="createdAt"
            label={t('created-at')}
            // format="YYYY/MM/DD"
            format="yyyy/MM/dd" // یا "yyyy-MM-dd" یا هر فرمت دلخواه
            disableFuture
            closeOnSelect
          />
        </Grid>
      </Grid>
    </Form>
  );
};
