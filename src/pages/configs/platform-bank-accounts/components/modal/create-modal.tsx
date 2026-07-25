import type { MappedCreatePlatformBankAccountsInput } from '@/domains/configs/platform-bank-accounts/mappers/create-platform-bank-accounts.mapper';
import type { DialogProps } from '@mui/material';

import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, X } from 'lucide-react';
import { useEffect, type FC } from 'react';
import { useForm } from 'react-hook-form';

import {
  Alert,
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

import { FiatTransferType, TransferMethodType } from '@/api/generated/api';
import { useCreatePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useCreatePlatformBankAccounts';
import { useTranslate } from '@/locales';
import { normalizeShebaNumber, toApiShebaNumber } from '@/utils/bank';
import { getShebaBank } from '@/utils/bank/sheba';

import { Field, Form } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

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
  // requires it but it has no manual input. Only write when the prefix actually
  // resolves: falling back to UNKNOWN would submit a bogus bank on create and
  // overwrite the stored value when editing. An unresolved prefix is reported on
  // the sheba field instead (see schema.ts).
  const shebaBankType = shebaBank?.bankType;
  useEffect(() => {
    if (!shebaBankType) return;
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
      // Only the fields the update endpoint accepts — the rest of the form
      // (bank/status/transfer types) is not editable once the account exists.
      updateBankAccount({
        id,
        account_name: values.account_name,
        account_number: values.account_number,
        card_number: values.card_number,
        is_automated: values.is_automated,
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
  const { data, isLoading, isError } = usePlatformBankAccounts(id);
  // `mutate`, not `mutateAsync`: nothing here consumes the promise, and an
  // unawaited `mutateAsync` rejects unhandled on every failed save. Errors are
  // already surfaced by the axios interceptor's toast.
  const { mutate: createBankAccount, isPending: createLoading } =
    useCreatePlatformBankAccounts(closeFormHandler);
  const { mutate: updateBankAccount, isPending: updateLoading } =
    useUpdatePlatformBankAccounts(closeFormHandler);

  // =============== PUT OLD DATA INTO THE FORM =============== //
  // Keyed on `open` because the modal stays mounted: dismissing it with the
  // backdrop or Esc bypasses `closeFormHandler`, so without resetting on every
  // open the next one would inherit the previous row's values.
  useEffect(() => {
    if (!dialogProps.open) return;
    // Backend returns sheba_number with the `IR` prefix; the form stores 24 bare
    // digits (see the `sheba` validation in schema-utils), so strip it on load.
    methods.reset(
      id && data
        ? { ...data, sheba_number: normalizeShebaNumber(data.sheba_number) }
        : defaultValues
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open, data, id]);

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
        {t(id ? 'edit-bank-account' : 'new-bank-account')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }}>
          <LoadingSection show={isLoading} />
          {/*
            Without the loaded record the form sits on its (invalid) defaults,
            and two of the required fields are not rendered in edit mode — so a
            submit would fail with nothing to show for it. Say what happened
            instead; the Confirm button stays disabled below.
          */}
          {Boolean(id) && isError ? (
            <Alert severity="error" sx={{ my: 3 }}>
              {t('bank-account-load-error')}
            </Alert>
          ) : (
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
                <Field.ShebaNumber name="sheba_number" label={t('sheba-number')} required />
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
              <Field.CardNumber name="card_number" label={t('card-number')} />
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
          )}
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
                // Editing needs the loaded record: it supplies the fields that
                // have no input in edit mode, and `isDirty` is measured against it.
                disabled={Boolean(id) && (!data || !methods.formState.isDirty)}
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
