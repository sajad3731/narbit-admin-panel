import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Form } from '@/components/hook-form';

import {
  audienceAppendDefaults,
  getAudienceAppendSchema,
  type AudienceAppendFormValues,
} from '../../schema';
import { CampaignAudienceUpload } from './campaign-form-fields';

interface AddUsersModalProps {
  open: boolean;
  onClose: () => void;
}

/** Widens a running campaign's target list — the same CSV the create form takes. */
export const AddUsersModal: FC<AddUsersModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const methods = useForm<AudienceAppendFormValues>({
    resolver: zodResolver(getAudienceAppendSchema(t) as any),
    defaultValues: audienceAppendDefaults,
  });

  const file = methods.watch('audience_file');

  useEffect(() => {
    if (open) methods.reset(audienceAppendDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    onClose();
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('campaign.add-user-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack sx={{ py: 1 }}>
            <CampaignAudienceUpload
              name="audience_file"
              onDelete={() => methods.setValue('audience_file', null, { shouldValidate: true })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" disabled={!file}>
              {t('campaign.save')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
