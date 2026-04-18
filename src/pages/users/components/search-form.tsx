import type { FC } from 'react';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Grid, MenuItem, TextField } from '@mui/material';

import { useTranslate } from 'src/locales';

import {
  FormSchema,
  LATEST_MOCK,
  defaultValues,
  USER_LEVEL_MOCK,
  type FormValues,
} from './form-helper';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  const onSubmit = (data: FormValues) => {
    console.log('فرم معتبر است ✅', data);
  };

  return (
    <Grid
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'space-between' }}
      p={2}
      gap={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Controller
          name="search"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('search')}
              error={!!errors.search}
              helperText={errors.search?.message ? t(errors.search.message) : ''}
              fullWidth
            />
          )}
        />
      </Grid>

      {/* -------- Latest -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Controller
          name="latest"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('latest')}
              type="email"
              error={!!errors.latest}
              helperText={errors.latest?.message ? t(errors.latest.message) : ''}
              fullWidth
            />
          )}
        />
      </Grid>

      {/* -------- Account Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Controller
          name="accountStatus"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('account-status')}
              type="number"
              error={!!errors.accountStatus}
              helperText={errors.accountStatus?.message ? t(errors.accountStatus.message) : ''}
              fullWidth
            />
          )}
        />
      </Grid>

      {/* -------- User Level -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Controller
          name="userLevel"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label={t('user-level')}
              error={!!errors.userLevel}
              helperText={errors.userLevel?.message ? t(errors.userLevel.message) : ''}
              fullWidth
            >
              {USER_LEVEL_MOCK.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Grid>

      {/* -------- Created At -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
        <Controller
          name="createdAt"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label={t('created-at')}
              error={!!errors.createdAt}
              helperText={errors.createdAt?.message ? t(errors.createdAt.message) : ''}
              fullWidth
            >
              {LATEST_MOCK.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Grid>
    </Grid>
  );
};
