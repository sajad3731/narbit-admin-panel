import type { DialogProps } from '@mui/material';
import type { MappedCreatePlatformBankAccountsInput } from 'src/domains/configs/platform-bank-accounts/mappers/create-platform-bank-accounts.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, X } from 'lucide-react';
import { useEffect, type FC } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { BankType, FiatTransferType, TransferMethodType } from 'src/api/generated/api';
import { useCreatePlatformBankAccounts } from 'src/domains/configs/platform-bank-accounts/hooks/useCreatePlatformBankAccounts';
import { useTranslate } from 'src/locales';
import { getShebaBank } from 'src/utils/bank/sheba';

import { Field, Form } from 'src/components/hook-form';

import { defaultValues, getFormSchema, type FormValues } from './schema';

interface CreatePlatformBankAccountModalProps extends DialogProps {}

export const CreatePlatformBankAccountModal: FC<CreatePlatformBankAccountModalProps> = ({
  ...dialogProps
}) => {
  // =============== HOOKS =============== //
  const { t, currentLang } = useTranslate('common');

  // =============== FORM =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(defaultValues);
  };

  // Resolve the bank from the leading digits of the entered sheba number so we
  // can show its name beneath the input as soon as it is identifiable.
  const shebaNumber = methods.watch('sheba_number');
  const shebaBank = getShebaBank(shebaNumber);
  // Persian is the primary language; fall back to it if the English name is missing.
  const shebaBankName = shebaBank
    ? currentLang.value === 'en'
      ? shebaBank.name || shebaBank.persianName
      : shebaBank.persianName
    : null;

  // Keep the (hidden) bank_type in sync with the identified bank. The create API
  // requires it but it has no manual input; unrecognized banks fall back to
  // UNKNOWN so the user is never blocked.
  const shebaBankType = shebaBank?.bankType ?? BankType.UNKNOWN;
  useEffect(() => {
    methods.setValue('bank_type', shebaBankType);
  }, [shebaBankType, methods]);

  const onSubmit = (values: FormValues) => {
    createBankAccount({
      ...values,
      // Sheba is stored as 24 digits in the form; the API expects the IR prefix.
      sheba_number: values.sheba_number.startsWith('IR')
        ? values.sheba_number
        : `IR${values.sheba_number}`,
    } as MappedCreatePlatformBankAccountsInput);
  };

  // =============== API CALLS =============== //
  const { mutateAsync: createBankAccount, isPending: createLoading } =
    useCreatePlatformBankAccounts(closeFormHandler);

  // =============== RENDERS =============== //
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
        {t('new-bank-account')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack
            direction="column"
            sx={{
              gap: 2,
              py: 3,
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 0.5,
                borderColor: 'divider',
                borderRadius: 1,
                px: 2,
                py: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('is-automated')}
              </Typography>
              {/* ================== STATUS ================== */}
              <Field.Switch name="is_automated" label="" />
            </Stack>
            {/*
              `bank_type` is derived locally from the sheba number (see the
              effect above). TODO: also populate `account_name` from the
              sheba-inquiry endpoint once available — it is required by the
              create API but is not entered manually (see schema.ts).
            */}
            <Field.Text name="account_name" label={t('account-name')} required />
            <Stack
              sx={{
                gap: 0.75,
              }}
            >
              <Field.Text name="sheba_number" label={t('sheba-number')} required />
              {shebaBankName && (
                <Stack
                  direction="row"
                  sx={{
                    alignItems: 'center',
                    gap: 0.75,
                    color: 'success.main',
                  }}
                >
                  <BadgeCheck size={18} />
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {shebaBankName}
                  </Typography>
                </Stack>
              )}
            </Stack>
            <Field.Text name="card_number" label={t('card-number')} />
            <Field.Text name="account_number" label={t('account-number')} required />

            <Field.Select name="fiat_transfer_type" label={t('transfer-type')} required>
              <MenuItem value="" sx={{ display: 'none' }} />
              {Object.values(FiatTransferType).map((value) => (
                <MenuItem key={value} value={value}>
                  {t(`fiat-transfer-types.${value}`)}
                </MenuItem>
              ))}
            </Field.Select>

            <Field.Select name="transfer_method_type" label={t('transfer-method')} required>
              <MenuItem value="" sx={{ display: 'none' }} />
              {Object.values(TransferMethodType).map((value) => (
                <MenuItem key={value} value={value}>
                  {t(`transfer-method-types.${value}`)}
                </MenuItem>
              ))}
            </Field.Select>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
            }}
          >
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={createLoading}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
