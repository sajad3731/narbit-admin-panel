import type { DialogProps } from '@mui/material';
import type { MappedUser } from 'src/domains/user/mappers/user.mapper';
import type { MappedUserSearchInput } from 'src/domains/kyc/mappers/update-kyc.mapper';

import { type FC, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { KYCLevelType } from 'src/api/generated/api';
import { useUpdateKyc } from 'src/domains/kyc/hooks/useUpdateKyc';

import { Form, Field } from 'src/components/hook-form';

import { getLevelFormSchema, levelDefaultValues } from './schema';

interface LevelModalProps extends DialogProps {
  userId: string;
  userLevel?: MappedUser['level'] | null;
}

export const LevelModal: FC<LevelModalProps> = ({ userId, userLevel, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<MappedUserSearchInput>({
    resolver: zodResolver(getLevelFormSchema(t)),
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
      <DialogTitle>{t('change-level')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <DialogContentText component="div" variant="caption" sx={{ mb: 2 }}>
            {t('user-current-level')}: {t(`kyc-level.${userLevel?.toLowerCase()}`) || '-'}
          </DialogContentText>
          <Stack direction="column" rowGap={2}>
            <Field.Select
              required
              name="level"
              label={t('change-level-to')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option
                  key={`latest mock select - ${item + index}`}
                  value={item}
                  disabled={item === userLevel}
                >
                  {t(`kyc-level.${item.toLowerCase()}`)}
                </option>
              ))}
            </Field.Select>
            <Field.Text required name="desc" label={t('description')} rows={3} multiline />
            <Field.Upload
              sx={{
                width: '100%',
                height: 106,
              }}
              onDelete={() => methods.resetField('file')}
              name="file"
            />
            {/* {selectedFile && (
              <ShowSelectedFile
                name={selectedFile.name}
                size={selectedFile.size}
                onDelete={() => methods.resetField('file')}
              />
            )} */}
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
