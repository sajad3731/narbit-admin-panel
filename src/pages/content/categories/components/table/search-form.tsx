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

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { CONTENT_PUBLISHED_STATUS } from '@/constants/selects';

import { filtersDefaultValues, type FiltersFormValues } from '@/pages/content/categories/schema';

// ----------------------------------------------------------------------

type Props = { onCreate?: () => void };

export const SearchForm: FC<Props> = ({ onCreate }) => {
  const { t } = useTranslate('common');

  const { control, reset, setValue } = useFormContext<FiltersFormValues>();
  const search = useWatch({ control, name: 'search' });
  const isPublished = useWatch({ control, name: 'isPublished' });
  const includeDeleted = useWatch({ control, name: 'includeDeleted' });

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
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Grid container spacing={1}>
          <Grid size={6}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={() => reset(filtersDefaultValues)}
            >
              {t('remove-all-filters')}
            </Button>
          </Grid>
          <Can perm={PERM.createCoinCategoryApiV1AdminContentCategoriesPost}>
            <Grid size={6}>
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
        </Grid>
      </Grid>
    </Grid>
  );
};
