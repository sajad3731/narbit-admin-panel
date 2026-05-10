import type { DialogProps } from '@mui/material';
import type { MappedUser } from 'src/domains/user/mappers/user.mapper';
import type { MappedUserSearchInput } from 'src/domains/kyc/mappers/update-kyc.mapper';

import { type FC, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Dialog, Button, DialogTitle, DialogActions, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';
import { KYCLevelType } from 'src/api/generated/api';
import { useUpdateKyc } from 'src/domains/kyc/hooks/useUpdateKyc';

import { Form, Field } from 'src/components/hook-form';

import { levelFormSchema, levelDefaultValues } from './schema';

interface LevelModalProps extends DialogProps {
  userId: string;
  userLevel?: MappedUser['level'] | null;
}

export const LevelModal: FC<LevelModalProps> = ({ userId, userLevel, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<MappedUserSearchInput>({
    resolver: zodResolver(levelFormSchema),
    defaultValues: levelDefaultValues,
  });

  const id = useWatch({ control: methods.control, name: 'id' });

  useEffect(() => {
    if (!userId || id) return;
    methods.setValue('id', userId);
  }, [id, methods, userId]);

  const closeForm = () => {
    if (!props.onClose) return;
    props.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  const { mutate: updateUserLevel, isPending: updateUserLevelLoading } = useUpdateKyc(closeForm);

  const onSubmit = (values: MappedUserSearchInput) => {
    updateUserLevel(values);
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
            >
              <option value="parent" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option
                  key={`parent feature select - ${item + index}`}
                  value={item}
                  disabled={item === userLevel}
                >
                  {item}
                </option>
              ))}
            </Field.Select>
            <Field.Select
              required
              name="default status"
              label={t('default-status')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option
                  key={`default status select - ${item + index}`}
                  value={item}
                  disabled={item === userLevel}
                >
                  {item}
                </option>
              ))}
            </Field.Select>
            <Field.Select
              required
              name="default-tag"
              label={t('default-tag')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option
                  key={`default tag select - ${item + index}`}
                  value={item}
                  disabled={item === userLevel}
                >
                  {item}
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
            <Button type="submit" loading={updateUserLevelLoading} variant="contained">
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
