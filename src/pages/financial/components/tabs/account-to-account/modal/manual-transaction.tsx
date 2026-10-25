import type { DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { useTranslate } from '@/locales';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import { useForm, useWatch } from 'react-hook-form';
import type { ManualTransactionInput, ManualTransactionValues } from './manual-transaction-schema';
import { createManualTransactionSchema } from './manual-transaction-schema';
import { useSearchPlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useSearchPlatformBankAccounts';
import { useEffect, useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { normalizeDigits } from '@/utils/number';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';
import { useSearchBankAccounts } from '@/domains/bank-account/hooks/useSearchBankAccounts';
import { useCreateManualFiatDeposit } from '@/domains/fiat/hooks/useCreateManualFiatDeposit';
import { toast } from 'sonner';

const ManualTransaction = ({ ...dialogProps }: DialogProps) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { t: tValidation } = useTranslate('validation');

  const [phoneInput, setPhoneInput] = useState('');
  const debouncedPhone = useDebounce(normalizeDigits(phoneInput), 400);

  const { data: platformBankAccounts } = useSearchPlatformBankAccounts({
    fiatTransferType: 'DEPOSIT',
    statusType: 'ACTIVE',
  });

  const { data: users, isFetching } = useSearchUsers(
    { phone: debouncedPhone },
    {
      query: {
        enabled: debouncedPhone.length >= 3,
      },
    }
  );

  const { mutate, isPending: isCreateManualFiatDepositLoading } = useCreateManualFiatDeposit();

  const destinationAccounts = platformBankAccounts?.rows.filter(
    (item) =>
      item.fiat_transfer_type === 'DEPOSIT' &&
      (item.transfer_method_type === 'ACCOUNT_TO_ACCOUNT' || item.transfer_method_type === 'MANUAL')
  );
  const schema = useMemo(() => createManualTransactionSchema(tValidation), [tValidation]);

  const form = useForm<ManualTransactionInput, unknown, ManualTransactionValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      user: null,
      sourceSheba: '',
      destinationAccount: '',
      amount: '',
      trackingCode: '',
      file: undefined,
    },
  });

  const selectedUser = useWatch({ control: form.control, name: 'user' });

  const { data: userBankAccounts } = useSearchBankAccounts(
    {
      userId: selectedUser?.id,
    },
    {
      query: {
        enabled: !!selectedUser,
      },
    }
  );

  useEffect(() => {
    form.resetField('sourceSheba', { defaultValue: '' });
  }, [selectedUser?.id, form]);

  const onSubmit = (data: ManualTransactionValues) => {
    const formData = new FormData();
    formData.append('file', data.file);

    mutate(
      {
        user_uuid: data.user.id,
        amount: data.amount,
        platform_bank_account_config_uuid: data.destinationAccount,
        bank_account_uuid: data.sourceSheba,
        bank_transaction_id: data.trackingCode,
        receipt: data.file,
      },
      {
        onSuccess() {
          toast.success(tMessages('content.created'));
          closeFormHandler();
        },
      }
    );
    // ...
  };

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    form.reset();
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('manual-transaction-registration')}
      </DialogTitle>
      <Form methods={form} onSubmit={form.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }} className="ss02">
          <Stack
            direction="column"
            sx={{
              rowGap: 3,
              paddingTop: '24px',
            }}
          >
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
            <Field.Select
              clearable
              name="sourceSheba"
              label={t('origin-sheba-number')}
              disabled={selectedUser ? false : true}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {userBankAccounts?.rows?.map((item, index) => (
                <MenuItem tabIndex={index} key={item.id} value={item.id ?? ''}>
                  <Stack direction="row" spacing={1.5}>
                    <img
                      src={item.logoUrl ?? ''}
                      alt="bank-logo"
                      style={{ width: '16px', height: '16px' }}
                    />
                    <Typography>{item.sheba}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Select clearable name="destinationAccount" label={t('destination-account')}>
              <MenuItem value="" sx={{ display: 'none' }} />
              {destinationAccounts?.map((item, index) => (
                <MenuItem
                  tabIndex={index}
                  key={item.platform_bank_account_config_uuid}
                  value={item.platform_bank_account_config_uuid}
                >
                  <Stack direction="row" spacing={1.5}>
                    <img
                      src={item.bank_type_meta.logo_url}
                      alt="bank-logo"
                      style={{ width: '16px', height: '16px' }}
                    />
                    <Typography>{item.sheba_number}</Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Text name="amount" type="number" label={t('deposit-amount')} />
            <Field.Text required name="trackingCode" label={t('tracking-code')} />
            <Field.Upload
              sx={{
                width: '100%',
                height: 106,
              }}
              onDelete={() => form.resetField('file')}
              name="file"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button
              variant="contained"
              type="submit"
              loading={isCreateManualFiatDepositLoading}
              disabled={isCreateManualFiatDepositLoading}
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default ManualTransaction;
