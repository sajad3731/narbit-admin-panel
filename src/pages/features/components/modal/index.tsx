import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  type DialogProps,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { FEATURE_BADGE_VARIANT, FEATURE_DISPLAY_TYPE } from 'src/constants/selects';
import type { MappedFeature } from 'src/domains/features/mappers/feature.mapper';

import { useCreateFeature } from 'src/domains/features/hooks/useCreateFeature';
import { useFeature } from 'src/domains/features/hooks/useFeature';
import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';
import { useUpdateFeature } from 'src/domains/features/hooks/useUpdateFeature';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';

import { defaultValues, formSchema, type FormSchema } from './schema';

const mapFeatureToFormValues = (feature: MappedFeature): FormSchema => ({
  name: feature.name,
  identifier: feature.identifier,
  displayType: feature.displayType,
  parentId: (feature.parentId ?? '') as FormSchema['parentId'],
  badge_label: feature.badge_label ?? '',
  badge_variant: (feature.badge_variant ?? '') as FormSchema['badge_variant'],
});

interface CreateFeatureModalProps extends DialogProps {
  featureId?: string | null;
}

export const CreateFeatureModal: FC<CreateFeatureModalProps> = ({ featureId, ...dialogProps }) => {
  const { t } = useTranslate('common');

  // =============================== FORM =============================== //
  const methods = useForm<FormSchema>({
    resolver: zodResolver(formSchema(t) as any),
    defaultValues,
  });

  const displayTypeValue = useWatch({ control: methods.control, name: 'displayType' });
  const badgeVariantValue = useWatch({ control: methods.control, name: 'badge_variant' });

  const handleCloseDialog = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  // =============================== APIs =============================== //
  const { data: featuresSearchData, isFetching: featuresSearchLoading } = useSearchFeatures(
    {
      page: 0,
      rowsPerPage: 100,
      order: 'desc',
    },
    {
      query: {
        enabled: dialogProps.open,
      },
    }
  );
  const { data: featureData, isFetching: featureLoading } = useFeature(featureId, {
    query: {
      enabled: Boolean(dialogProps.open && featureId),
    },
  });
  const { mutate: createFeature, isPending: createFeatureLoading } =
    useCreateFeature(handleCloseDialog);
  const { mutate: updateFeature, isPending: updateFeatureLoading } =
    useUpdateFeature(handleCloseDialog);

  // =============================== SYNC FORM WITH DIALOG STATE =============================== //
  useEffect(() => {
    if (!dialogProps.open) return;

    // Create mode → defaults right away.
    if (!featureId) {
      methods.reset(defaultValues);
      return;
    }

    // Edit mode → wait for the feature AND the parent options, so the parentId
    // select already has a matching <MenuItem> when its value is set (otherwise
    // MUI warns about an out-of-range value while the options are still loading).
    if (!featureData || !featuresSearchData) return;

    methods.reset({
      name: featureData.name,
      identifier: featureData.identifier,
      displayType: featureData.displayType,
      parentId: featureData.parentId ?? '',
      badge_label: featureData.badge_label ?? '',
      badge_variant: featureData.badge_variant ?? ('' as any),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open, featureId, featureData, featuresSearchData]);

  // =============================== PARENT_LIST =============================== //
  const PARENT_LIST = useMemo(
    () => featuresSearchData?.rows.map((item) => ({ label: item.name, value: item.id })) || [],
    [featuresSearchData?.rows]
  );

  // =============================== SUBMIT =============================== //
  const onSubmit = (values: FormSchema) => {
    if (featureId) {
      updateFeature(cleanEmptyParams({ id: featureId, ...values }) as any);
    } else {
      createFeature(cleanEmptyParams(values) as any);
    }
  };

  // =============================== RENDER =============================== //
  return (
    <Dialog {...dialogProps}>
      <DialogTitle>{t(featureId ? 'edit-feature' : 'create-new-feature')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <Stack direction="column" rowGap={2}>
            <Field.Text required name="identifier" label={t('feature-id')} />
            <Field.Text required name="name" label={t('feature-name')} />
            <Field.Select
              clearable
              name="parentId"
              label={t('parent')}
              disabled={featuresSearchLoading}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {PARENT_LIST.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  key={`parent id select - ${value + index}`}
                  value={value}
                >
                  {label}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Select name="displayType" label={t('statuses')} required>
              <MenuItem value="" sx={{ display: 'none' }} />
              {FEATURE_DISPLAY_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  disabled={value === displayTypeValue}
                  tabIndex={index}
                  key={`default status select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Text name="badge_label" label={t('default-badge-label')} />
            <Field.Select name="badge_variant" label={t('default-badge-variant')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {FEATURE_BADGE_VARIANT.map(({ label, value }, index) => (
                <MenuItem
                  disabled={value === badgeVariantValue}
                  tabIndex={index}
                  key={`default status select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" alignItems="center" justifyContent="end" gap={1.5}>
            <Button type="button" variant="outlined" onClick={handleCloseDialog}>
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              loading={createFeatureLoading || updateFeatureLoading || featureLoading}
              variant="contained"
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
