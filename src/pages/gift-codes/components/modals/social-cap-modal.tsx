import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { getSocialCapSchema, socialCapDefaults, type SocialCapFormValues } from '../../schema';

interface SocialCapModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The platform-wide Toman ceiling every social gift code draws against — one
 * number, shared by all of them, which is why it lives on the toolbar rather
 * than on any single code.
 */
export const SocialCapModal: FC<SocialCapModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const methods = useForm<SocialCapFormValues>({
    resolver: zodResolver(getSocialCapSchema(t) as any),
    defaultValues: socialCapDefaults,
  });

  // TODO(api): prefill with the current cap once the endpoint exists.
  useEffect(() => {
    if (open) methods.reset(socialCapDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    // TODO(api): submit once the gift-code endpoints exist in the OpenAPI spec.
    onClose();
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.edit-social-cap')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack sx={{ pt: 1 }}>
            <Field.Text name="cap" type="number" label={t('gift.cap')} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit">
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
