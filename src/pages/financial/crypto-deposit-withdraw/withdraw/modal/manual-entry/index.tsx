import { useEffect, useMemo, useState, type FC } from 'react';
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
import { decimalize, fThousandSeparator, normalizeDigits } from '@/utils/number';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';
import { useSearchNetworkCurrencyConfigs } from '@/domains/configs/network-currencies/hooks/useSearchNetworkCurrencyConfigs';
import type { CurrencyType } from '@/api/generated/api';
import { CircleCheck } from 'lucide-react';
import { useCreateCryptoWithdrawManually } from '@/domains/crypto/hooks/useCreateCryptoWithdrawManually';
import { toast } from 'sonner';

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
  const { t: tMessages } = useTranslate('messages');
  const { t: tValidation } = useTranslate('validation');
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

  const { mutate, isPending } = useCreateCryptoWithdrawManually();

  const [addressRegex, setAddressRegex] = useState<string>();
  const schema = useMemo(
    () => getManualEntrySchema(tValidation, addressRegex),
    [tValidation, addressRegex]
  );

  const methods = useForm<ManualEntryValues>({
    resolver: zodResolver(schema as any),
    defaultValues: {
      user: undefined,
      currency_type: '',
      network_currency_type: '' as any,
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

  const activeNetworks =
    currencyType !== ''
      ? networks?.rows.filter(
          (item) => item.status_type === 'ACTIVE' && item.withdraw_status_type === 'ACTIVE'
        )
      : [];

  const networkType = useWatch({ control: methods.control, name: 'network_currency_type' });

  const selectedNetwork = activeNetworks?.find((n) => n.virtual_machine_type === networkType);

  const withdrawFee = selectedNetwork ? selectedNetwork.withdraw_fee : 0;

  // keep regex in sync with the selected network
  useEffect(() => {
    setAddressRegex(selectedNetwork?.address_regex ?? undefined);
  }, [activeNetworks, networkType]);

  // re-validate the address when the network (regex) changes
  useEffect(() => {
    if (methods.getValues('destination_address')) {
      methods.trigger('destination_address');
    }
  }, [addressRegex]);

  // a network belongs to one currency, so clear it when the currency changes
  useEffect(() => {
    methods.setValue('network_currency_type', '' as any);
  }, [currencyType]);

  const destinationAddress = useWatch({ control: methods.control, name: 'destination_address' });

  const isAddressValid = useMemo(() => {
    if (!addressRegex || !destinationAddress) return false;
    try {
      return new RegExp(addressRegex).test(destinationAddress.trim());
    } catch {
      return false; // malformed regex from the API: show no green
    }
  }, [addressRegex, destinationAddress]);

  const onSubmit = (data: ManualEntryValues) => {
    mutate(
      {
        amount: data.amount,
        currency_type: data.currency_type as CurrencyType,
        destination_address: data.destination_address,
        user_uuid: data.user.id,
        virtual_machine_type: data.network_currency_type,
      },
      {
        onSuccess() {
          toast.success(tMessages('content.created'));
          closeFormHandler();
        },
      }
    );
  };

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  const isMinimumWithdrawAmountError =
    selectedNetwork && amount
      ? decimalize(amount).lessThan(selectedNetwork?.minimum_withdraw_amount)
      : false;

  const { errors } = methods.formState;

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

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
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
                  {activeNetworks?.map((item) => (
                    <MenuItem key={item.virtual_machine_type} value={item.virtual_machine_type}>
                      {item.virtual_machine_type} ({item.network_currency_type})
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
              dir="rtl"
              error={!!errors.amount || isMinimumWithdrawAmountError}
              helperText={
                selectedNetwork ? (
                  <Typography variant="subtitle2" sx={{ width: '100%', direction: 'rtl' }}>
                    حداقل میزان برداشت {selectedNetwork?.minimum_withdraw_amount}{' '}
                    {selectedNetwork?.currency_type_meta.persian_name} است
                  </Typography>
                ) : undefined
              }
            />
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
                <Typography variant="subtitle2">{t('fee')}</Typography>
                {withdrawFee ? (
                  <Typography variant="subtitle2">{fThousandSeparator(withdrawFee)}</Typography>
                ) : (
                  <Typography variant="subtitle2">-</Typography>
                )}
              </Stack>
            </Box>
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
                    {fThousandSeparator(
                      withdrawFee ? decimalize(amount).minus(withdrawFee).toFixed() : amount
                    )}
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
              dir="rtl"
              color={isAddressValid ? 'success' : 'primary'}
              focused={isAddressValid || undefined}
              slotProps={{
                input: {
                  startAdornment: isAddressValid ? (
                    <InputAdornment position="start">
                      <CircleCheck style={{ width: 24, height: 24, color: '#16A34A' }} />
                    </InputAdornment>
                  ) : null,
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
            <Button
              type="submit"
              variant="contained"
              loading={isPending}
              disabled={isPending || isMinimumWithdrawAmountError}
            >
              {t('submit')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
