import type { DialogProps } from '@mui/material';
import type { MappedUserStatusInput } from 'src/domains/user/mappers/update-status.mapper';
import type { MappedUser } from 'src/domains/user/mappers/user.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { useUpdateStatus } from 'src/domains/user/hooks/useUpdateStatus';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';

import { TChip } from 'src/components/translated-chip';
import { UserActivationStatusChipMapper } from 'src/constants/chips';
import { ACCOUNT_STATUS } from 'src/constants/selects';
import { getStatusFormSchema, statusDefaultValues } from './schema';

interface StatusModalProps extends DialogProps {
  userId: string;
  userStatus?: MappedUser['status'] | null;
}

export const StatusModal: FC<StatusModalProps> = ({ userId, userStatus, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<MappedUserStatusInput>({
    resolver: zodResolver(getStatusFormSchema(t)),
    defaultValues: statusDefaultValues,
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

  const { mutate: updateUserStatus, isPending: updateUserStatusLoading } =
    useUpdateStatus(closeForm);

  const onSubmit = (values: MappedUserStatusInput) => {
    updateUserStatus(cleanEmptyParams(values) as MappedUserStatusInput);
  };

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: { sx: { minWidth: { sm: 480 } } },
      }}
    >
      <DialogTitle>{t('change-user-status')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <DialogContentText component="div" variant="caption" sx={{ mb: 2 }}>
            {t('user-current-status')}:{' '}
            {userStatus ? <TChip {...UserActivationStatusChipMapper[userStatus]} /> : ''}
          </DialogContentText>
          <Stack
            direction="column"
            sx={{
              rowGap: 2,
            }}
          >
            <Field.Select required name="status" label={t('change-status-to')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {ACCOUNT_STATUS.map(({ label, value }, index) => (
                <MenuItem
                  key={`user status - ${value + index}`}
                  value={value}
                  disabled={value === userStatus}
                  tabIndex={index}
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
            <Button type="submit" loading={updateUserStatusLoading} variant="contained">
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
