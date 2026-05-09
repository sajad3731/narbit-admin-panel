import type { DialogProps } from '@mui/material';
import type { MappedUser } from 'src/domains/user/mappers/user.mapper';
import type { MappedUserStatusInput } from 'src/domains/user/mappers/update-status.mapper';

import { type FC, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Chip,
  Stack,
  Dialog,
  Button,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { UserActivationStatusType } from 'src/api/generated/api';
import { useUpdateStatus } from 'src/domains/user/hooks/useUpdateStatus';

import { Form, Field } from 'src/components/hook-form';

import { statusFormSchema, statusDefaultValues } from './schema';

interface StatusModalProps extends DialogProps {
  userId: string;
  userStatus?: MappedUser['status'] | null;
}

export const StatusModal: FC<StatusModalProps> = ({ userId, userStatus, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<MappedUserStatusInput>({
    resolver: zodResolver(statusFormSchema),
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
    console.log('values.id: ', values.id);
    updateUserStatus(cleanEmptyParams(values) as MappedUserStatusInput);
  };

  const userStatusMapper: Record<UserActivationStatusType, React.JSX.Element> = {
    ACTIVE: <Chip label={t('user-status.active')} variant="soft" color="success" />,
    BLOCKED: <Chip label={t('user-status.blocked')} variant="soft" color="error" />,
    INACTIVE: <Chip label={t('user-status.inactive')} variant="soft" color="warning" />,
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
            {t('user-current-status')}: {userStatus ? userStatusMapper[userStatus] : ''}
          </DialogContentText>
          <Stack direction="column" rowGap={2}>
            <Field.Select
              required
              name="status"
              label={t('change-status-to')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {Object.values(UserActivationStatusType).map((item, index) => (
                <option
                  key={`user status - ${item + index}`}
                  value={item}
                  disabled={item === userStatus}
                >
                  {t(`user-status.${item.toLowerCase()}`)}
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
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" alignItems="center" justifyContent="end" gap={1.5}>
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
