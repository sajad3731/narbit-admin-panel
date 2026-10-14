import type { DialogProps } from '@/components/dialog';
import { useTranslate } from '@/locales';
import {
  Box,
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
import type { NewFiatWithdrawInput, NewFiatWithdrawValues } from './new-fiat-withdraw-schema';
import { createNewFiatWithdrawSchema } from './new-fiat-withdraw-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, Form } from '@/components/hook-form';
import { useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { calculateFee, decimalize, fThousandSeparator, normalizeDigits } from '@/utils/number';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';
import { useSearchBankAccounts } from '@/domains/bank-account/hooks/useSearchBankAccounts';
import { useCreateManualFiatWithdraw } from '@/domains/fiat/hooks/useCreateManualFiatWithdraw';
import { toast } from 'sonner';
import { useSearchFiatConfigs } from '@/domains/configs/fiat-configs/hooks/useSearchFiatConfigs';

const NewFiatWithdrawModal = ({ ...dialogProps }: DialogProps) => {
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

  const { data: fiatConfigs } = useSearchFiatConfigs({
    transferMethodType: 'MANUAL',
    withdrawStatusType: 'ACTIVE',
  });
  const fiatConfigManual = fiatConfigs ? fiatConfigs.rows[0] : undefined;

  const { mutate, isPending: isCreateManualFiatWithdrawPending } = useCreateManualFiatWithdraw();

  const schema = useMemo(() => createNewFiatWithdrawSchema(tValidation), [tValidation]);

  const form = useForm<NewFiatWithdrawInput, unknown, NewFiatWithdrawValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      user: null,
      sheba: '',
      amount: '',
    },
  });

  const amount = useWatch({ control: form.control, name: 'amount' });
  const fee =
    fiatConfigManual && fiatConfigs
      ? calculateFee(
          amount,
          decimalize(fiatConfigManual.withdraw_fee_percent).dividedBy(100).toNumber(),
          fiatConfigManual.minimum_withdraw_fee_amount,
          fiatConfigManual.maximum_withdraw_fee_amount
        ).toFixed(0)
      : 0;
  const fianlAmount = decimalize(amount).minus(fee).toFixed(0);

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

  const onSubmit = (data: NewFiatWithdrawValues) => {
    mutate(
      {
        amount: data.amount,
        user_uuid: data.user.id,
        bank_account_uuid: data.sheba,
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
        {t('add-withdraw')}
      </DialogTitle>
      <Form methods={form} onSubmit={form.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative', paddingBottom: 3 }} className="ss02">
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
              name="sheba"
              label={t('sheba-number')}
              disabled={selectedUser ? false : true}
            >
              <MenuItem value="" sx={{ display: 'none' }} />
              {userBankAccounts?.rows?.map((item, index) => (
                <MenuItem tabIndex={index} key={item.id} value={item.id}>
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
            <Field.Text name="amount" type="number" label={t('withdraw-amount')} />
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
                {fee ? (
                  <Typography variant="subtitle2">
                    {fThousandSeparator(fee)} {t('toman')}
                  </Typography>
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
                    {fThousandSeparator(fianlAmount)} {t('toman')}
                  </Typography>
                ) : (
                  <Typography variant="subtitle2">-</Typography>
                )}
              </Stack>
            </Box>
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
              loading={isCreateManualFiatWithdrawPending}
              disabled={isCreateManualFiatWithdrawPending}
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default NewFiatWithdrawModal;
