import type { FC } from 'react';
import type { GiftFixedCodeRow, GiftUniqueCodeRow } from '@/types/gift-code.types';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import {
  getGiftCodeEditSchema,
  giftCodeEditDefaults,
  type GiftCodeEditFormValues,
} from '../../schema';
import { GiftDateFields, GiftSwitchRow } from './gift-form-fields';

interface EditGiftCodeModalProps {
  open: boolean;
  onClose: () => void;
  row: GiftFixedCodeRow | GiftUniqueCodeRow | null;
}

const isFixed = (row: GiftFixedCodeRow | GiftUniqueCodeRow): row is GiftFixedCodeRow =>
  'code' in row;

/**
 * Everything that defines the gift is frozen once codes are in users' hands —
 * only the redemption window, the announcement and the on/off switch can still
 * change. The frozen values stay on screen, disabled, so the admin can see what
 * they are editing; they are read straight off the row rather than registered
 * as form fields, since nothing may submit them.
 */
export const EditGiftCodeModal: FC<EditGiftCodeModalProps> = ({ open, onClose, row }) => {
  const { t } = useTranslate('common');

  const methods = useForm<GiftCodeEditFormValues>({
    resolver: zodResolver(getGiftCodeEditSchema(t) as any),
    defaultValues: giftCodeEditDefaults,
  });

  useEffect(() => {
    if (!open || !row) return;
    methods.reset({
      startAt: row.startAt,
      endAt: row.endAt,
      notificationType: '',
      isActive: row.status === 'ACTIVE',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, row]);

  const onSubmit = methods.handleSubmit(() => {
    // TODO(api): submit once the gift-code endpoints exist in the OpenAPI spec.
    onClose();
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.edit-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {/* -------- Frozen, for context only -------- */}
            {row && isFixed(row) ? (
              <>
                <Grid size={{ xs: 12, sm: row.equivalentCode ? 6 : 12 }}>
                  <TextField disabled fullWidth label={t('gift.code')} value={row.code} />
                </Grid>
                {row.equivalentCode && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      disabled
                      fullWidth
                      label={t('gift.equivalent-code')}
                      value={row.equivalentCode}
                    />
                  </Grid>
                )}
              </>
            ) : (
              <Grid size={12}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.codes-count-input')}
                  value={row?.codesCount ?? ''}
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField disabled fullWidth label={t('currency')} value={row?.currencyType ?? ''} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                disabled
                fullWidth
                label={t('gift.gift-amount')}
                value={row?.giftAmount ?? ''}
              />
            </Grid>
            <Grid size={12}>
              <TextField disabled fullWidth label={t('gift.cap')} value={row?.cap ?? ''} />
            </Grid>
            <Grid size={12}>
              <TextField
                disabled
                fullWidth
                label={t('gift.action')}
                value={row?.action ? t(`gift.actions.${row.action}`) : t('gift.no-action')}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                disabled
                fullWidth
                label={t('users')}
                value={
                  row?.audienceScope
                    ? t(`gift.audience-scopes.${row.audienceScope}`)
                    : row
                      ? t(`gift.audiences.${row.audience}`)
                      : ''
                }
              />
            </Grid>

            {/* -------- Editable -------- */}
            <GiftDateFields />
            <Grid size={12}>
              {/* TODO(api): announcement types arrive with the gift-code endpoints. */}
              <Field.Select name="notificationType" label={t('gift.notification-type')}>
                {[]}
              </Field.Select>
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
    </Dialog>
  );
};
