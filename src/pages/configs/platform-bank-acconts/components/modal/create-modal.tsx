import type { DialogProps } from '@mui/material';
import type { MappedCreatePlatformBankAccountsInput } from '@/domains/configs/platform-bank-accounts/mappers/create-platform-bank-accounts.mapper';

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

import { BankType, FiatTransferType, TransferMethodType } from '@/api/generated/api';
import { useCreatePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useCreatePlatformBankAccounts';
import { useTranslate } from '@/locales';
import { normalizeShebaNumber, toApiShebaNumber } from '@/utils/bank';
import { getShebaBank } from '@/utils/bank/sheba';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';

import { LoadingSection } from '@/components/loading-section';
import { usePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformBankAccounts';
import { useUpdatePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useUpdatePlatformBankAccounts';
import { defaultValues, getFormSchema, type FormValues } from './schema';

interface CreatePlatformBankAccountModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const CreatePlatformBankAccountModal: FC<CreatePlatformBankAccountModalProps> = ({
  id,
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
    if (id) {
      // The form is reset() with the loaded data, so `isDirty` reflects whether
      // the user actually changed anything — skip the update call if not.
      if (!methods.formState.isDirty) {
        closeFormHandler();
        return;
      }
      updateBankAccount({
        id,
        ...values,
        sheba_number: toApiShebaNumber(values.sheba_number),
      });
      return;
    }
    createBankAccount({
      ...values,
      // Sheba is stored as 24 digits in the form; the API expects the IR prefix.
      sheba_number: toApiShebaNumber(values.sheba_number),
    } as MappedCreatePlatformBankAccountsInput);
  };

  // =============== API CALLS =============== //
  const { data, isLoading } = usePlatformBankAccounts(id);
  const { mutateAsync: createBankAccount, isPending: createLoading } =
    useCreatePlatformBankAccounts(closeFormHandler);
  const { mutateAsync: updateBankAccount, isPending: updateLoading } =
    useUpdatePlatformBankAccounts(closeFormHandler);

  // =============== PUT OLD DATA INTO THE FORM =============== //
  useEffect(() => {
    if (!data || !id) return;
    // Backend returns sheba_number with the `IR` prefix; the form stores 24 bare
    // digits (see the `sheba` validation in schema-utils), so strip it on load.
    methods.reset({ ...data, sheba_number: normalizeShebaNumber(data.sheba_number) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, id]);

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
        <DialogContent sx={{ position: 'relative' }}>
          <LoadingSection show={isLoading} />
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

            {!id && (
              <>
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
              </>
            )}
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
            <Can
              perm={
                id
                  ? PERM.updatePlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidPut
                  : PERM.createPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPost
              }
            >
              <Button
                variant="contained"
                type="submit"
                loading={createLoading || updateLoading}
                disabled={Boolean(id) && !methods.formState.isDirty}
              >
                {t('confirm')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
