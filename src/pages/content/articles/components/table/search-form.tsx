import type { FC } from 'react';

import { CirclePlus, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, IconButton, InputAdornment, MenuItem } from '@mui/material';

import { CurrencyType } from '@/api/generated/api';
import { useSearchCategories } from '@/domains/content/categories/hooks/useSearchCategories';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { CONTENT_PUBLISHED_STATUS } from '@/constants/selects';

import { filtersDefaultValues, type FiltersFormValues } from '@/pages/content/articles/schema';

// ----------------------------------------------------------------------

type Props = { onCreate?: () => void };

export const SearchForm: FC<Props> = ({ onCreate }) => {
  const { t } = useTranslate('common');

  const { can } = useRoles();
  const canReadCategories = can(PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet);

  const { control, reset, setValue } = useFormContext<FiltersFormValues>();
  const search = useWatch({ control, name: 'search' });
  const scope = useWatch({ control, name: 'scope' });
  const isPublished = useWatch({ control, name: 'isPublished' });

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

  return (
    <Grid
      container
      spacing={2}
      sx={{
        alignItems: 'center',
        p: 2,
      }}
    >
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
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="scope" label={t('content.article.scope')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          <MenuItem value="global">{t('content.article.scope-global')}</MenuItem>
          <MenuItem value="coin">{t('content.article.scope-coin')}</MenuItem>
          <MenuItem value="category">{t('content.article.scope-category')}</MenuItem>
        </Field.Select>
      </Grid>
      {scope === 'coin' && (
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Field.Select name="currencyType" label={t('content.filters.currency')} clearable>
            <MenuItem value="" sx={{ display: 'none' }} />
            {Object.values(CurrencyType).map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
      )}
      {scope === 'category' && (
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Field.Select name="coinCategoryId" label={t('content.filters.category')} clearable>
            <MenuItem value="" sx={{ display: 'none' }} />
            {(categoriesData?.rows ?? []).map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.nameFa}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
      )}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="isPublished" label={t('content.filters.status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {CONTENT_PUBLISHED_STATUS.map((option) => (
            <MenuItem
              key={option.value}
              value={option.value}
              disabled={isPublished === option.value}
            >
              {t(option.label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={() => reset(filtersDefaultValues)}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
      <Can perm={PERM.createCoinArticleApiV1AdminContentArticlesPost}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
      </Can>
      <Grid size={{ xs: 12 }}>
        <Field.Switch name="includeDeleted" label={t('content.show-deleted')} />
      </Grid>
    </Grid>
  );
};
