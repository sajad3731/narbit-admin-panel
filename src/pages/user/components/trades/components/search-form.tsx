import type { FC } from 'react';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL } from 'src/constants/selects';

import { Form, Field } from 'src/components/hook-form';

import { getFormSchema, defaultValues, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = (data: FormValues) => {
    console.log('فرم معتبر است ✅', data);
  };

  return (
    <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid
        container
        justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
        p={2}
        gap={2}
      >
        {/* -------- Search -------- */}
        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          <Field.Text name="search" label={t('search')} />
        </Grid>

        {/* -------- All Markets -------- */}
        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          <Field.Select name="all-markets" label={t('all-markets')} disabled>
            <option value="" style={{ display: 'none' }} />
            {USER_LEVEL.map(({ label, value }, index) => (
              <option tabIndex={index} key={`latest mock select - ${value + index}`} value={value}>
                {t(label)}
              </option>
            ))}
          </Field.Select>
        </Grid>
        {/* -------- Date -------- */}
        <Grid size={{ xs: 12, sm: 4, md: 3 }} className="ss02">
          <Field.DatePicker
            name="date"
            label={t('date')}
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
