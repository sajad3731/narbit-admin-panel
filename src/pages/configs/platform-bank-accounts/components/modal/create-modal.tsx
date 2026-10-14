import type { MappedCreatePlatformBankAccountsInput } from '@/domains/configs/platform-bank-accounts/mappers/create-platform-bank-accounts.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck } from 'lucide-react';
import { useEffect, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import type {
  FiatProviderType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
} from '@/api/generated/api';
import { useCreatePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useCreatePlatformBankAccounts';
import { useTranslate } from '@/locales';
import { normalizeShebaNumber, toApiShebaNumber } from '@/utils/bank';
import { getShebaBank } from '@/utils/bank/sheba';

import { Field, Form } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { LoadingSection } from '@/components/loading-section';
import { FIAT_PROVIDER_TYPE, FIAT_TRANSFER_TYPE, TRANSFER_METHOD_TYPE } from '@/constants/selects';
import { usePlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/usePlatformBankAccounts';
import { useTogglePlatformBankAccountStatus } from '@/domains/configs/platform-bank-accounts/hooks/useTogglePlatformBankAccountStatus';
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
  // const isActive = useWatch({ control: methods.control, name: 'status_type' });
  const shebaBankType = shebaBank?.bankType;
  const providerTypeValue = useWatch({ control: methods.control, name: 'provider_type' });
  const transferTypeValue = useWatch({ control: methods.control, name: 'fiat_transfer_type' });
  const transferMethodValue = useWatch({ control: methods.control, name: 'transfer_method_type' });

  // =============== SET SHEBA NUMBER =============== //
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
        provider_type: (values.provider_type as FiatProviderType) || undefined,
        is_automated: values.is_automated,
        is_default: values.is_default,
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
  const { mutate: createBankAccount, isPending: createLoading } =
    useCreatePlatformBankAccounts(closeFormHandler);
  const { mutate: updateBankAccount, isPending: updateLoading } =
    useUpdatePlatformBankAccounts(closeFormHandler);
  const { mutate: updateAccountStatus, isPending: updateAccountStatusLoading } =
    useTogglePlatformBankAccountStatus();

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
    <Dialog fullWidth maxWidth="sm" {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t(id ? 'edit-bank-account' : 'new-bank-account')}
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }}>
          <LoadingSection show={isLoading} />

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
                  {t('status')}
                </Typography>
                {/* ================== STATUS TYPE ================== */}
                <Field.EnumSwitch
                  name="status_type"
                  activeEnum="ACTIVE"
                  inactiveEnum="INACTIVE"
                  disabled={updateAccountStatusLoading}
                  onBeforeChange={(nextValue) => {
                    // On create there is no record yet — the value is sent with
                    // the create request, so just let the form field change.
                    if (!id) return;
                    updateAccountStatus(
                      {
                        id,
                        status_type:
                          nextValue as NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
                      },
                      {
                        // The switch flips optimistically; put it back if the
                        // status never actually changed on the server.
                        onError: () =>
                          methods.setValue(
                            'status_type',
                            nextValue === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
                          ),
                      }
                    );
                  }}
                />
              </Stack>
              <Divider />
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
                {/* ================== IS AUTOMATED ================== */}
                <Field.Switch name="is_automated" label="" />
              </Stack>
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
                  {t('is-default')}
                </Typography>
                {/* ================== IS DEFAULT ================== */}
                <Field.Switch name="is_default" label="" />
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
              <Field.Select name="provider_type" label={t('fiat-provider-type')} clearable>
                <MenuItem value="" sx={{ display: 'none' }} />
                {FIAT_PROVIDER_TYPE.map(({ label, value }, index) => (
                  <MenuItem
                    disabled={providerTypeValue === value}
                    tabIndex={index}
                    key={`transfer type select - ${value + index}`}
                    value={value}
                  >
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
              {!id && (
                <>
                  <Field.Select name="fiat_transfer_type" label={t('transfer-type')} required>
                    {FIAT_TRANSFER_TYPE.map(({ label, value }, index) => (
                      <MenuItem
                        disabled={transferTypeValue === value}
                        tabIndex={index}
                        key={`transfer type select - ${value + index}`}
                        value={value}
                      >
                        {t(label)}
                      </MenuItem>
                    ))}
                  </Field.Select>
                  <Field.Select name="transfer_method_type" label={t('transfer-method')} required>
                    {TRANSFER_METHOD_TYPE.map(({ label, value }, index) => (
                      <MenuItem
                        disabled={transferMethodValue === value}
                        tabIndex={index}
                        key={`transfer method select - ${value + index}`}
                        value={value}
                      >
                        {t(label)}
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
                  ? PERM.fiatUpdatePlatformBankAccountConfig
                  : PERM.fiatCreatePlatformBankAccountConfig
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
