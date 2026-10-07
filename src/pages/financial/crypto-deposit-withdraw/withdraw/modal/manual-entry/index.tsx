import { useState, type FC } from 'react';
import type { ManualEntryValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field, Form } from '@/components/hook-form';

import { getManualEntrySchema } from './schema';
import { useDebounce } from 'minimal-shared/hooks';
import { fThousandSeparator, normalizeDigits } from '@/utils/number';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';
import { useSearchNetworkCurrencyConfigs } from '@/domains/configs/network-currencies/hooks/useSearchNetworkCurrencyConfigs';
import { CurrencyType } from '@/api/generated/api';
import { CircleCheck } from 'lucide-react';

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
  const [phoneInput, setPhoneInput] = useState('');
  const debouncedPhone = useDebounce(normalizeDigits(phoneInput), 400);

  const { data: users, isFetching } = useSearchUsers(
    { phone: debouncedPhone },
    {
      query: {
        enabled: debouncedPhone.length >= 3,
      },
    }
  );

  const methods = useForm<ManualEntryValues>({
    resolver: zodResolver(getManualEntrySchema(t) as any),
    defaultValues: {
      user: undefined,
      currency_type: '',
      network_currency_type: '' as any,
      amount: '',
      service_fee: '',
      destination_address: '',
    },
    mode: 'onBlur',
  });

  const currencyType = useWatch({ control: methods.control, name: 'currency_type' });
  const amount = useWatch({ control: methods.control, name: 'amount' });

  const { data: networks } = useSearchNetworkCurrencyConfigs(
    {
      currency_type: currencyType as CurrencyType,
    },
    {
      query: {
        enabled: currencyType !== '',
      },
    }
  );

  const activeNetwotks =
    currencyType !== ''
      ? networks?.rows.filter(
          (item) => item.status_type === 'ACTIVE' && item.withdraw_status_type === 'ACTIVE'
        )
      : [];

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(getManualEntrySchema(t) as any);
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('add-item')}
      </DialogTitle>

      <Form methods={methods}>
        <DialogContent className="ss02">
          <Stack direction="column" sx={{ gap: 2.5, py: 1 }}>
            <Field.Autocomplete
              name="user"
              label={t('user-phone-number')}
              options={users?.rows ?? []}
              loading={isFetching}
              filterOptions={(options) => options}
              getOptionLabel={(option) => option.phone}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onInputChange={(_, value, reason) => {
                if (reason === 'input') setPhoneInput(value);
                if (reason === 'clear') setPhoneInput('');
              }}
              noOptionsText={
                phoneInput.length < 3 ? t('type-at-least-3-digits') : t('data-not-found')
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  <Stack>
                    <Typography variant="body2">{option.phone}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.fullName}
                    </Typography>
                  </Stack>
                </li>
              )}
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
                <Field.Select
                  name="network_currency_type"
                  label={t('network')}
                  disabled={currencyType === ''}
                >
                  <MenuItem value="" sx={{ display: 'none' }} />
                  {activeNetwotks?.map((item) => (
                    <MenuItem key={item.network_currency_type} value={item.network_currency_type}>
                      {item.network_currency_type}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            </Grid>

            <Field.Text
              fullWidth
              name="amount"
              type="number"
              label={t('withdraw-amount')}
              dir="ltr"
            />
            <Field.Text fullWidth name="service_fee" type="number" label={t('fee')} dir="ltr" />
            <Box
              sx={(theme) => ({
                backgroundColor: theme.vars.palette.background.default,
                padding: '16px',
                borderRadius: '8px',
              })}
            >
              <Stack
                direction="row"
                sx={{
                  width: '100%',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="subtitle2">{t('final-amount')}</Typography>
                {amount ? (
                  <Typography variant="subtitle2">
                    {fThousandSeparator(amount)} {t('toman')}
                  </Typography>
                ) : (
                  <Typography variant="subtitle2">-</Typography>
                )}
              </Stack>
            </Box>
            <Field.Text
              fullWidth
              name="destination_address"
              label={t('destination-wallet-address')}
              dir="ltr"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CircleCheck style={{ width: 24, height: 24, color: '#16A34A' }} />
                    </InputAdornment>
                  ),
                },
              }}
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
