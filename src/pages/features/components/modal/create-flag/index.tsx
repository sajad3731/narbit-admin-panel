import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, MenuItem, Stack } from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { FEATURE_BADGE_VARIANT, FEATURE_DISPLAY_TYPE } from '@/constants/selects';
import { useAssignFeatureFlag } from '@/domains/features/flags/hooks/useAssignFeatureFlag';
import { defaultValues, formSchema, type FormSchema } from './schema';

interface CreateFeatureModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const CreateFeatureFlagModal: FC<CreateFeatureModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');

  // =============================== FORM =============================== //
  const methods = useForm<FormSchema>({
    resolver: zodResolver(formSchema(t) as any),
    defaultValues,
  });

  const displayTypeValue = useWatch({ control: methods.control, name: 'display_type' });
  const badgeVariantValue = useWatch({ control: methods.control, name: 'badge_variant' });

  // =============================== FORM CLEANER =============================== //
  useEffect(() => {
    if (dialogProps.open) return;
    methods.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open]);

  // =============================== MODAL CLOSE HANDLER =============================== //
  const handleCloseDialog = () => {
    if (!dialogProps.onClose) return;
    methods.reset(defaultValues);
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  // =============================== APIs =============================== //
  const { mutate: assignFeatureFlag, isPending: assignFeatureFlagLoading } =
    useAssignFeatureFlag(handleCloseDialog);

  // =============================== SUBMIT =============================== //
  const onSubmit = (values: FormSchema) => {
    if (!id) return;
    assignFeatureFlag({ id, ...values });
  };

  // =============================== RENDER =============================== //
  return (
    <Dialog {...dialogProps}>
      <DialogTitle>{t('create-flag-for-users')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <Stack
            direction="column"
            sx={{
              rowGap: 2,
            }}
          >
            {/* ===== Badge label ===== */}
            <Field.Text name="badge_label" label={t('badge-label')} clearable />
            {/* ===== Display type ===== */}
            <Field.Select name="display_type" label={t('display-type')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {FEATURE_DISPLAY_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  disabled={displayTypeValue === value}
                  tabIndex={index}
                  key={`display type select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* ===== Badge variant ===== */}
            <Field.Select name="badge_variant" label={t('badge-variant')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {FEATURE_BADGE_VARIANT.map(({ label, value }, index) => (
                <MenuItem
                  disabled={badgeVariantValue === value}
                  tabIndex={index}
                  key={`display type select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
            {/* ===== File uploader ===== */}
            <Field.Upload
              sx={{
                width: '100%',
                height: 106,
              }}
              onDelete={() => methods.resetField('file')}
              name="file"
              accept={{ 'text/csv': ['.csv'] }}
              helperText={t('accept-only-csv-file')}
              placeholder={t('accept-only-csv-file')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'end',
              gap: 1.5,
            }}
          >
            <Button type="button" variant="outlined" onClick={handleCloseDialog}>
              {t('cancel')}
            </Button>
            <Button type="submit" loading={assignFeatureFlagLoading} variant="contained">
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
