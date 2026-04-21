import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Dialog, Button, DialogTitle, DialogActions, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form, Field } from 'src/components/hook-form';

import { formSchema, defaultValues } from './schema';

interface LevelModalProps extends DialogProps {
  userStatus: MappedUser['status'];
}

export const LevelModal: FC<LevelModalProps> = ({ userStatus, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<any>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = (e: any) => {
    if (props.onClose) {
      props.onClose(e ?? {}, 'escapeKeyDown');
    }
  };

  return (
    <Dialog {...props}>
      <DialogTitle>
        {t(`modal.title.${userStatus === 'ACTIVE' ? 'user-deactivation' : 'user-activation'}`)}
      </DialogTitle>
      <DialogContent sx={{ paddingTop: '10px !important' }}>
        <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column">
            <Field.Text name="search" label={t('search')} />
          </Stack>
        </Form>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" alignItems="center" justifyContent="end" gap={1.5}>
          <Button
            variant="outlined"
            onClick={(e) => props.onClose && props.onClose(e, 'escapeKeyDown')}
          >
            {t('cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              handleSubmit(onSubmit);
            }}
          >
            {t('confirm')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
