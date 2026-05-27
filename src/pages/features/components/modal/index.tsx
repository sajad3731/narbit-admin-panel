import { useForm, useWatch } from 'react-hook-form';
import { useMemo, type FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  DialogTitle,
  DialogActions,
  DialogContent,
  type DialogProps,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useFeature } from 'src/domains/features/hooks/useFeature';
import { FEATURE_BADGE, FEATURE_DISPLAY_TYPE } from 'src/constants/selects';
import { useCreateFeature } from 'src/domains/features/hooks/useCreateFeature';
import { useUpdateFeature } from 'src/domains/features/hooks/useUpdateFeature';
import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';

import { Form, Field } from 'src/components/hook-form';

import { formSchema, defaultValues, type FormSchema } from './schema';

interface CreateFeatureModalProps extends DialogProps {
  featureId?: string | null;
}

export const CreateFeatureModal: FC<CreateFeatureModalProps> = ({ featureId, ...props }) => {
  const { t } = useTranslate('common');

  // =============================== FORM =============================== //
  const methods = useForm<FormSchema>({
    resolver: zodResolver(formSchema(t) as any),
    defaultValues,
  });

  const parentIdValue = useWatch({ control: methods.control, name: 'parentId' });
  const displayTypeValue = useWatch({ control: methods.control, name: 'displayType' });
  const badgeValue = useWatch({ control: methods.control, name: 'badge' });

  const closeForm = () => {
    if (!props.onClose) return;
    props.onClose({}, 'escapeKeyDown');
    methods.reset();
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
        enabled: props.open,
      },
    }
  );
  const { data: featureData, isFetching: featureLoading } = useFeature(featureId, {
    query: {
      enabled: Boolean(props.open && featureId),
    },
  });
  const { mutate: createFeature, isPending: createFeatureLoading } = useCreateFeature(closeForm);
  const { mutate: updateFeature, isPending: updateFeatureLoading } = useUpdateFeature(closeForm);

  // =============================== FILL OLD DATE (UPDATE MODE) =============================== //
  const formIdentifier = useWatch({ control: methods.control, name: 'identifier' });

  useEffect(() => {
    if (!featureData || formIdentifier === featureData.identifier) return;
    methods.reset(featureData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featureData, formIdentifier]);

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
    <Dialog {...props}>
      <DialogTitle>{t('create-new-feature')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <Stack direction="column" rowGap={2}>
            <Field.Text required name="identifier" label={t('feature-id')} />
            <Field.Text required name="name" label={t('feature-name')} />
            <Field.Select name="parentId" label={t('parent')} disabled={featuresSearchLoading}>
              <option value="parent" style={{ display: 'none' }} />
              {PARENT_LIST.map(({ label, value }, index) => (
                <option
                  disabled={value === parentIdValue}
                  tabIndex={index}
                  style={{ cursor: 'pointer' }}
                  key={`parent id select - ${value + index}`}
                  value={value}
                >
                  {label}
                </option>
              ))}
            </Field.Select>
            <Field.Select name="displayType" label={t('statuses')} required>
              <option value="" style={{ display: 'none' }} />
              {FEATURE_DISPLAY_TYPE.map(({ label, value }, index) => (
                <option
                  disabled={value === displayTypeValue}
                  tabIndex={index}
                  style={{ cursor: 'pointer' }}
                  key={`default status select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
                </option>
              ))}
            </Field.Select>
            <Field.Select name="badge" label={t('default-badge')}>
              <option value="" style={{ display: 'none' }} />
              {FEATURE_BADGE.map(({ label, value }, index) => (
                <option
                  disabled={value === badgeValue}
                  tabIndex={index}
                  style={{ cursor: 'pointer' }}
                  key={`default badge select - ${value + index}`}
                  value={value}
                >
                  {t(label)}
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
