import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, Grid, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import {
  getGiftUniqueCodeSchema,
  giftUniqueCodeDefaults,
  type GiftUniqueCodeFormValues,
} from '../../schema';
import {
  GiftActionRow,
  GiftAmountFields,
  GiftDateFields,
  GiftSourceAccountField,
  GiftSwitchRow,
} from './gift-form-fields';

interface UniqueCodeFormProps {
  open: boolean;
  onClose: () => void;
}

/**
 * A batch of single-use codes. There is no code to type and no cap to set —
 * the batch size is the cap, and each code is claimed by exactly one user, so
 * the audience fields the fixed form carries have nothing to target here.
 */
export const UniqueCodeForm: FC<UniqueCodeFormProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const methods = useForm<GiftUniqueCodeFormValues>({
    resolver: zodResolver(getGiftUniqueCodeSchema(t) as any),
    defaultValues: giftUniqueCodeDefaults,
  });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(giftUniqueCodeDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    // TODO(api): submit once the gift-code endpoints exist in the OpenAPI spec.
    onClose();
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid size={12}>
            <Field.Text name="codesCount" type="number" label={t('gift.codes-count-input')} />
          </Grid>

          <GiftAmountFields />
          <GiftDateFields />
          <GiftActionRow />
          <GiftSourceAccountField />

          <Grid size={12}>
            <GiftSwitchRow name="sendNotification" label={t('gift.send-notification')} />
          </Grid>
          <Grid size={12}>
            <GiftSwitchRow name="isActive" label={t('status')} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button variant="outlined" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="contained" type="submit">
            {t('submit')}
          </Button>
        </Stack>
      </DialogActions>
    </Form>
  );
};
