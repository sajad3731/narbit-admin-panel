import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { usePayoutLimitConfig } from '@/domains/marketing/hooks/usePayoutLimitConfig';
import { useUpsertPayoutLimitConfig } from '@/domains/marketing/hooks/useUpsertPayoutLimitConfig';

import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';

import { getSocialCapSchema, socialCapDefaults, type SocialCapFormValues } from '../../schema';

interface SocialCapModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The per-user ceiling every social gift code draws against — one number shared
 * by all of them, which is why it lives on the toolbar rather than on any single
 * campaign. Entered in toman; the mapper converts to the rial the endpoint stores.
 */
export const SocialCapModal: FC<SocialCapModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  // Only fetched while the dialog is open — the cap has one consumer, this form.
  const { data: config, isFetching } = usePayoutLimitConfig({ query: { enabled: open } });
  const { mutateAsync, isPending } = useUpsertPayoutLimitConfig();

  const methods = useForm<SocialCapFormValues>({
    resolver: zodResolver(getSocialCapSchema(t) as any),
    defaultValues: socialCapDefaults,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({ per_user_social_cap_irr: config?.per_user_social_cap_irr ?? '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, config]);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await mutateAsync({ per_user_social_cap_irr: values.per_user_social_cap_irr as string });
      toast.success(tMessages('gift.cap-saved'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.edit-social-cap')}
      </DialogTitle>
      {isFetching ? (
        <LoadingSection show />
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Stack sx={{ pt: 1 }}>
              <Field.Text
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start">{t('toman')}</InputAdornment>,
                  },
                }}
                name="per_user_social_cap_irr"
                type="number"
                label={t('gift.cap')}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button variant="outlined" onClick={onClose}>
                {t('back')}
              </Button>
              <Button variant="contained" type="submit" loading={isPending}>
                {t('submit')}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
