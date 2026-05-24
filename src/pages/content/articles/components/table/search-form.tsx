import type { FC } from 'react';

import { X, CirclePlus } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import {
  Grid,
  Button,
  Switch,
  IconButton,
  InputAdornment,
  FormControlLabel,
  MenuItem,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { CurrencyType } from 'src/api/generated/api';
import { useSearchCategories } from 'src/domains/content/categories/hooks/useSearchCategories';

import { Field } from 'src/components/hook-form';

import { filtersDefaultValues, type FiltersFormValues } from '../../schema';

// ----------------------------------------------------------------------

type Props = { onCreate?: () => void };

export const SearchForm: FC<Props> = ({ onCreate }) => {
  const { t } = useTranslate('common');

  const { control, reset, setValue } = useFormContext<FiltersFormValues>();
  const search = useWatch({ control, name: 'search' });
  const scope = useWatch({ control, name: 'scope' });
  const includeDeleted = useWatch({ control, name: 'includeDeleted' });
  const isPublished = useWatch({ control, name: 'isPublished' });

  const { data: categoriesData } = useSearchCategories({
    page: 0,
    rowsPerPage: 100,
    includeDeleted: false,
  });

  return (
    <Grid container alignItems="center" p={2} spacing={2}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text
          name="search"
          label={t('content.filters.search')}
          slotProps={{
            input: {
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setValue('search', '', { shouldDirty: true })}
                  >
                    <X size={16} />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Field.Select name="scope" label={t('content.article.scope')}>
          <MenuItem value="">{t('all-markets')}</MenuItem>
          <MenuItem value="global">{t('content.article.scope-global')}</MenuItem>
          <MenuItem value="coin">{t('content.article.scope-coin')}</MenuItem>
          <MenuItem value="category">{t('content.article.scope-category')}</MenuItem>
        </Field.Select>
      </Grid>
      {scope === 'coin' && (
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <Field.Select name="currencyType" label={t('content.filters.currency')}>
            <MenuItem value="">{t('all-markets')}</MenuItem>
            {Object.values(CurrencyType).map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
      )}
      {scope === 'category' && (
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <Field.Select name="coinCategoryId" label={t('content.filters.category')}>
            <MenuItem value="">{t('all-markets')}</MenuItem>
            {(categoriesData?.rows ?? []).map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.nameFa}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
      )}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Field.Select name="isPublished" label={t('content.filters.status')}>
          <MenuItem value="">{t('content.all-statuses')}</MenuItem>
          <MenuItem value="true" disabled={isPublished === 'true'}>
            {t('content.published')}
          </MenuItem>
          <MenuItem value="false" disabled={isPublished === 'false'}>
            {t('content.draft')}
          </MenuItem>
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(includeDeleted)}
              onChange={(_, checked) => setValue('includeDeleted', checked, { shouldDirty: true })}
            />
          }
          label={t('content.show-deleted')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 12 }}>
        <Grid container spacing={1}>
          <Grid size={{ xs: 6, md: 3 }}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={() => reset(filtersDefaultValues)}
            >
              {t('remove-all-filters')}
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              startIcon={<CirclePlus size={16} />}
              onClick={onCreate}
            >
              {t('content.create-new')}
            </Button>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};
