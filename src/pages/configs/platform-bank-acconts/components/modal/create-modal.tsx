import type { DialogProps } from '@mui/material';
import type { MappedCreatePlatformBankAccountsInput } from 'src/domains/configs/platform-bank-accounts/mappers/create-platform-bank-accounts.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { type FC } from 'react';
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
} from '@mui/material';

import { FiatTransferType, TransferMethodType } from 'src/api/generated/api';
import { useCreatePlatformBankAccounts } from 'src/domains/configs/platform-bank-accounts/hooks/useCreatePlatformBankAccounts';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';

import { defaultValues, getFormSchema, type FormValues } from './schema';

interface CreatePlatformBankAccountModalProps extends DialogProps {}

export const CreatePlatformBankAccountModal: FC<CreatePlatformBankAccountModalProps> = ({
  ...dialogProps
}) => {
  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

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
          <Stack direction="column" gap={2} py={3}>
            {/*
              TODO: when the sheba field is completed, call the sheba-inquiry
              endpoint and populate `bank_type` and `account_name` via
              methods.setValue(...). Those two values are required by the create
              API but are not entered manually (see schema.ts).
            */}
            <Field.Text name="sheba_number" label={t('sheba-number')} required />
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
          <Stack direction="row" alignItems="center" spacing={1.5}>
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
