import type { DialogProps } from '@mui/material';

import { type FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Dialog, Button, DialogTitle, DialogActions, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';
import { KYCLevelType } from 'src/api/generated/api';
import { FEATURE_BADGE, FEATURE_DISPLAY_TYPE } from 'src/constants/selects';
import { useCreateFeature } from 'src/domains/features/hooks/useCreateFeature';

import { Form, Field } from 'src/components/hook-form';

import { formSchema, defaultValues, type FormSchema } from './schema';

interface CreateFeatureModalProps extends DialogProps {}

export const CreateFeatureModal: FC<CreateFeatureModalProps> = ({ ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<FormSchema>({
    resolver: zodResolver(formSchema(t)),
    defaultValues,
  });

  const closeForm = () => {
    if (!props.onClose) return;
    props.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  const { mutate: createFeature, isPending: createFeatureLoading } = useCreateFeature(closeForm);

  const onSubmit = (values: FormSchema) => {
    createFeature(values);
  };

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: { sx: { minWidth: { sm: 480 } } },
      }}
    >
      <DialogTitle>{t('create-new-feature')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <Stack direction="column" rowGap={2}>
            <Field.Text name="featureId" label={t('feature-id')} />
            <Field.Text name="featureName" label={t('feature-name')} />
            <Field.Select
              required
              name="parent"
              label={t('parent')}
              slotProps={{
                select: { native: true },
              }}
              disabled
            >
              <option value="parent" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option key={`parent feature select - ${item + index}`} value={item}>
                  {item}
                </option>
              ))}
            </Field.Select>
            <Field.Select
              required
              name="displayType"
              label={t('display-type')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {FEATURE_DISPLAY_TYPE.map((item, index) => (
                <option key={`default status select - ${item.value + index}`} value={item.value}>
                  {t(item.label)}
                </option>
              ))}
            </Field.Select>
            <Field.Select
              required
              name="badge"
              label={t('default-badge')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {FEATURE_BADGE.map((item, index) => (
                <option key={`default badge select - ${item.value + index}`} value={item.value}>
                  {t(item.label)}
                </option>
              ))}
            </Field.Select>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" alignItems="center" justifyContent="end" gap={1.5}>
            <Button type="button" variant="outlined" onClick={closeForm}>
              {t('cancel')}
            </Button>
            <Button type="submit" loading={createFeatureLoading} variant="contained">
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
