import type { DialogProps } from '@mui/material';
import type { FC } from 'react';
import type { ManualEntryValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { X } from 'lucide-react';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
} from '@mui/material';

import { NETWORK_CURRENCY_TYPE } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field, Form } from '@/components/hook-form';

import { getManualEntrySchema, manualEntryDefaultValues } from './schema';

// ----------------------------------------------------------------------

interface ManualEntryModalProps extends Omit<DialogProps, 'id'> {}

/**
 * Registers a withdrawal the platform never processed — one an admin settled
 * outside of it entirely, as opposed to the manual completion that closes a
 * withdrawal the user did ask for.
 *
 * The form is complete and validates; submitting is not possible yet, because
 * no endpoint accepts it (see the schema). Wiring it up is a mutation call in
 * `onSubmit` and dropping the notice below.
 */
export const ManualEntryModal: FC<ManualEntryModalProps> = ({ ...dialogProps }) => {
  const { t } = useTranslate('common');

  const methods = useForm<ManualEntryValues>({
    resolver: zodResolver(getManualEntrySchema(t) as any),
    defaultValues: manualEntryDefaultValues,
    mode: 'onBlur',
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(manualEntryDefaultValues);
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('add-item')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <Form methods={methods}>
        <DialogContent className="ss02">
          <Stack direction="column" sx={{ gap: 2.5, py: 1 }}>
            <Alert severity="info">{t('api-not-available')}</Alert>

            <Field.Text fullWidth name="user_uuid" label={t('user-uuid')} dir="ltr" />
            <Field.Text
              fullWidth
              name="source_address"
              label={t('source-wallet-address')}
              dir="ltr"
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrenciesAutoComplete
                  name="currency_type"
                  label={t('currency')}
                  valueKey="code"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select name="network_currency_type" label={t('network')}>
                  <MenuItem value="" sx={{ display: 'none' }} />
                  {NETWORK_CURRENCY_TYPE.map(({ label, value }) => (
                    <MenuItem key={`manual-entry-network-select-${value}`} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            </Grid>

            <Field.Text fullWidth name="amount" label={t('withdraw-amount')} dir="ltr" />
            <Field.Text fullWidth name="service_fee" label={t('fee')} dir="ltr" />
            <Field.Text
              fullWidth
              name="destination_address"
              label={t('destination-wallet-address')}
              dir="ltr"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'end' }}>
            <Button variant="outlined" color="inherit" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            {/* Enabled the day a create endpoint exists to send this to. */}
            <Button type="button" variant="contained" disabled>
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
