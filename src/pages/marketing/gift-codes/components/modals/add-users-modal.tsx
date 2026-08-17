import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useAppendGiftCodeCampaignAudience } from '@/domains/marketing/hooks/useAppendGiftCodeCampaignAudience';

import { Form } from '@/components/hook-form';

import {
  audienceAppendDefaults,
  getAudienceAppendSchema,
  type AudienceAppendFormValues,
} from '../../schema';
import { GiftAudienceUpload } from './gift-form-fields';

interface AddUsersModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string | null;
}

/**
 * Widens an existing campaign's target list — the same CSV the create form
 * accepts, applied after the fact. The response says how many landed, how many
 * were already there, and which rows matched no account.
 */
export const AddUsersModal: FC<AddUsersModalProps> = ({ open, onClose, campaignId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { mutateAsync, isPending } = useAppendGiftCodeCampaignAudience();

  const methods = useForm<AudienceAppendFormValues>({
    resolver: zodResolver(getAudienceAppendSchema(t) as any),
    defaultValues: audienceAppendDefaults,
  });

  const file = methods.watch('audienceFile');

  useEffect(() => {
    if (open) methods.reset(audienceAppendDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!campaignId || !values.audienceFile) return;

    try {
      const result = await mutateAsync({
        campaignId,
        audienceFile: values.audienceFile,
      });

      toast.success(
        tMessages('gift.audience-appended', {
          added: result.addedCount,
          skipped: result.skippedDuplicateCount,
        })
      );
      if (result.unresolvedRows.length) {
        toast.warning(tMessages('gift.unresolved-rows', { count: result.unresolvedRows.length }));
      }
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.add-user-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack sx={{ py: 1 }}>
            <GiftAudienceUpload
              name="audienceFile"
              onDelete={() => methods.setValue('audienceFile', null, { shouldValidate: true })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending} disabled={!file}>
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
