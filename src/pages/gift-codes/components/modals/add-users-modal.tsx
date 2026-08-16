import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form';

import {
  getGiftUsersUploadSchema,
  giftUsersUploadDefaults,
  type GiftUsersUploadFormValues,
} from '../../schema';
import { GiftUsersUpload } from './gift-form-fields';

interface AddUsersModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Widens an existing code's target list by uploading more users to it — the
 * same Excel/CSV list the create form accepts, applied after the fact.
 */
export const AddUsersModal: FC<AddUsersModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const methods = useForm<GiftUsersUploadFormValues>({
    resolver: zodResolver(getGiftUsersUploadSchema(t) as any),
    defaultValues: giftUsersUploadDefaults,
  });

  const file = methods.watch('usersFile');

  useEffect(() => {
    if (open) methods.reset(giftUsersUploadDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    // TODO(api): submit once the gift-code endpoints exist in the OpenAPI spec.
    onClose();
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.add-user-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack sx={{ py: 1 }}>
            <GiftUsersUpload
              name="usersFile"
              onDelete={() => methods.setValue('usersFile', null, { shouldValidate: true })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" disabled={!file}>
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
