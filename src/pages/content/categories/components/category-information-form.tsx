import type { FC } from 'react';

import { Grid, Paper, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';
import { RHFFilePicker } from 'src/components/file-picker';

// ----------------------------------------------------------------------

interface CategoryInformationFormProps {
  isEditMode: boolean;
  slugDisabled?: boolean;
}

export const CategoryInformationForm: FC<CategoryInformationFormProps> = ({
  isEditMode,
  slugDisabled,
}) => {
  const { t } = useTranslate('common');

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('content.categories')}
      </Typography>
      <Grid container columnSpacing={2} rowSpacing={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="slug"
            label={t('content.category.slug')}
            disabled={!isEditMode || slugDisabled}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="displayOrder"
            type="number"
            label={t('content.category.display-order')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text name="nameFa" label={t('content.category.name-fa')} disabled={!isEditMode} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text name="nameEn" label={t('content.category.name-en')} disabled={!isEditMode} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Field.Text
            name="shortDescription"
            label={t('content.category.short-description')}
            multiline
            rows={2}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Field.Editor name="longDescriptionHtml" editable={isEditMode} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <RHFFilePicker
            name="coverFileId"
            label={t('content.category.cover')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <RHFFilePicker
            name="iconFileId"
            label={t('content.category.icon')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Switch
            name="isPublished"
            label={t('content.is-published')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Switch name="isFeatured" label={t('content.is-featured')} disabled={!isEditMode} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="seoTitle"
            label={t('content.category.seo-title')}
            disabled={!isEditMode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="seoDescription"
            label={t('content.category.seo-description')}
            multiline
            rows={2}
            disabled={!isEditMode}
          />
        </Grid>
      </Grid>
    </Paper>
  );
};
