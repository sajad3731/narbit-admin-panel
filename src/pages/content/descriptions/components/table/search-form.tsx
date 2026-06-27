import type { FC } from 'react';

import { CirclePlus, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, IconButton, InputAdornment, MenuItem } from '@mui/material';

import { CurrencyType } from '@/api/generated/api';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { CONTENT_PUBLISHED_STATUS } from '@/constants/selects';

import { filtersDefaultValues, type FiltersFormValues } from '@/pages/content/descriptions/schema';

// ----------------------------------------------------------------------

type Props = { onCreate?: () => void };

export const SearchForm: FC<Props> = ({ onCreate }) => {
  const { t } = useTranslate('common');

  const { control, reset, setValue } = useFormContext<FiltersFormValues>();
  const search = useWatch({ control, name: 'search' });
  const currencyType = useWatch({ control, name: 'currencyType' });
  const isPublished = useWatch({ control, name: 'isPublished' });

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
        <Field.Select name="currencyType" label={t('content.filters.currency')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {Object.values(CurrencyType).map((c) => (
            <MenuItem key={c} value={c} disabled={currencyType === c}>
              {c}
            </MenuItem>
          ))}
        </Field.Select>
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
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={() => reset(filtersDefaultValues)}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
      <Can perm={PERM.createCoinDescriptionApiV1AdminContentDescriptionsPost}>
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
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Switch name="includeDeleted" label={t('content.show-deleted')} />
      </Grid>
    </Grid>
  );
};
