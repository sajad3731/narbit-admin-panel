import type { FC } from 'react';

import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material';

import { CurrencyType } from '@/api/generated/api';
import { useSearchCategories } from '@/domains/content/categories/hooks/useSearchCategories';
import { useTranslate } from '@/locales';

import { RHFFilePicker } from '@/components/file-picker';
import { Field } from '@/components/hook-form';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { type ArticleScope, type DetailsFormValues } from '@/pages/content/articles/schema';

// ----------------------------------------------------------------------

interface Props {
  isEditMode: boolean;
}

export const ArticleInformationForm: FC<Props> = ({ isEditMode }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  const canReadCategories = can(PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet);

  const { control, setValue } = useFormContext<DetailsFormValues>();
  const scope = useWatch({ control, name: 'scope' });

  // Only fetch categories when the user can read them — otherwise the backend
  // returns 403 for an article-only role.
  const { data: categoriesData } = useSearchCategories(
    {
      page: 0,
      rowsPerPage: 100,
      includeDeleted: false,
    },
    { query: { enabled: canReadCategories } }
  );

  useEffect(() => {
    if (scope === 'global') {
      setValue('currencyType', null);
      setValue('coinCategoryId', null);
    } else if (scope === 'coin') {
      setValue('coinCategoryId', null);
    } else if (scope === 'category') {
      setValue('currencyType', null);
    }
  }, [scope, setValue]);

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('content.articles')}
      </Typography>
      <Grid container columnSpacing={2} rowSpacing={3}>
        <Grid size={{ xs: 12 }}>
          <Field.Text name="title" label={t('content.article.title')} disabled={!isEditMode} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Field.Editor name="bodyHtml" editable={isEditMode} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <RHFFilePicker
            name="coverFileId"
            label={t('content.article.cover')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Grid container columnSpacing={2} rowSpacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="readingTimeMinutes"
                type="number"
                label={t('content.article.reading-time')}
                disabled={!isEditMode}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="displayOrder"
                type="number"
                label={t('content.article.display-order')}
                disabled={!isEditMode}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Field.Switch
                name="isPublished"
                label={t('content.is-published')}
                disabled={!isEditMode}
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <FormControl disabled={!isEditMode}>
            <FormLabel>{t('content.article.scope')}</FormLabel>
            <RadioGroup
              row
              value={scope}
              onChange={(_, value) =>
                setValue('scope', value as ArticleScope, { shouldValidate: true })
              }
            >
              <FormControlLabel
                value="global"
                control={<Radio />}
                label={t('content.article.scope-global')}
              />
              <FormControlLabel
                value="coin"
                control={<Radio />}
                label={t('content.article.scope-coin')}
              />
              <FormControlLabel
                value="category"
                control={<Radio />}
                label={t('content.article.scope-category')}
              />
            </RadioGroup>
          </FormControl>
        </Grid>
        {scope === 'coin' && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Field.Select
              name="currencyType"
              label={t('content.article.currency-type')}
              disabled={!isEditMode}
            >
              <MenuItem value="" />
              {Object.values(CurrencyType).map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
        )}
        {scope === 'category' && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Field.Select
              name="coinCategoryId"
              label={t('content.article.coin-category')}
              disabled={!isEditMode}
            >
              <MenuItem value="" />
              {(categoriesData?.rows ?? []).map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.nameFa} ({c.slug})
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
};
