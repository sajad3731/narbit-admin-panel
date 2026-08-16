import type { MappedUser } from '@/domains/user/mappers/user.mapper';
import type { MappedUserSearchInput } from '@/domains/verification/kyc/mappers/update-kyc.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { USER_LEVEL } from '@/constants/selects';
import { useUpdateKyc } from '@/domains/verification/kyc/hooks/useUpdateKyc';
import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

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
    <Dialog {...props}>
      <DialogTitle>{t('change-level')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <DialogContentText component="div" variant="caption" sx={{ mb: 2 }}>
            {t('user-current-level')}: {t(`kyc-level.${userLevel}`) || '-'}
          </DialogContentText>
          <Stack
            direction="column"
            sx={{
              rowGap: 2,
            }}
          >
            <Field.Select required name="level" label={t('change-level-to')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {USER_LEVEL.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  style={{
                    cursor: 'pointer',
                  }}
                  disabled={value === userLevel}
                  value={value}
                  key={`kyc level select - ${index}`}
                >
                  {t(label)}
                </MenuItem>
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
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'end',
              gap: 1.5,
            }}
          >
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
