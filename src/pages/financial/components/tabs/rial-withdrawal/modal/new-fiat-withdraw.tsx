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
import { newFiatWithdrawSchema } from './new-fiat-withdraw-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, Form } from '@/components/hook-form';
import { useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { fThousandSeparator, normalizeDigits } from '@/utils/number';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';
import { useSearchBankAccounts } from '@/domains/bank-account/hooks/useSearchBankAccounts';

const NewFiatWithdrawModal = ({ ...dialogProps }: DialogProps) => {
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

  const form = useForm<NewFiatWithdrawInput, unknown, NewFiatWithdrawValues>({
    resolver: zodResolver(newFiatWithdrawSchema),
    defaultValues: {
      user: null,
      sheba: '',
      amount: '',
    },
  });

  const amount = useWatch({ control: form.control, name: 'amount' });

  const selectedUser = useWatch({ control: form.control, name: 'user' });
  console.log('selectedUser');
  console.log(selectedUser);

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
    console.log(data);
    // data.amount is a number here
    // ...
  };

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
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
                {amount ? (
                  <Typography variant="subtitle2">
                    {fThousandSeparator(amount)} {t('toman')}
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
                    {fThousandSeparator(amount)} {t('toman')}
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
              لغو
            </Button>
            <Button variant="contained" type="submit">
              تایید
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

export default NewFiatWithdrawModal;
