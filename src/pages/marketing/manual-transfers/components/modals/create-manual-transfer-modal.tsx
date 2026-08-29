import type {
  CurrencyType,
  ManualTransferAudienceType as ManualTransferAudienceTypeValue,
  ManualTransferRestInputDTOV1,
  ManualTransferType,
  NotificationType,
} from '@/api/generated/api';

import { ManualTransferAudienceType } from '@/api/generated/api';
import type { ManualTransferFormValues, ManualTransferRecipientValue } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { isCompleteIranMobile } from '@/utils/number';

import { useConfirmManualTransfer } from '@/domains/marketing/hooks/useConfirmManualTransfer';
import { useExecuteManualTransfer } from '@/domains/marketing/hooks/useExecuteManualTransfer';
import { useResolveUserByPhone } from '@/domains/user/hooks/useResolveUserByPhone';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { Label } from '@/components/label';
import {
  MANUAL_TRANSFER_AUDIENCE,
  MANUAL_TRANSFER_NOTIFICATION_TYPE,
  MANUAL_TRANSFER_TYPE,
} from '@/constants/selects';

import { getManualTransferSchema, manualTransferDefaults } from '../../schema';
import { RecipientsPicker } from './recipients-picker';
import { TransferReview } from './transfer-review';

interface CreateManualTransferModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Money leaves an account here, so the dialog is two steps rather than one: the
 * form is answered by `/confirmation`, which prices the transfer and reports the
 * sender's balance, and only the button under that summary executes it. Both
 * endpoints take the same body, so what is reviewed is exactly what is sent.
 */
export const CreateManualTransferModal: FC<CreateManualTransferModalProps> = ({
  open,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const [payload, setPayload] = useState<ManualTransferRestInputDTOV1 | null>(null);

  const {
    mutateAsync: confirmTransfer,
    data: confirmation,
    reset: resetConfirmation,
    isPending: isConfirming,
  } = useConfirmManualTransfer();
  const { mutateAsync: executeTransfer, isPending: isExecuting } = useExecuteManualTransfer();

  const methods = useForm<ManualTransferFormValues>({
    resolver: zodResolver(getManualTransferSchema(t) as any),
    defaultValues: manualTransferDefaults,
  });

  const { control, setValue } = methods;

  const senderPhone = useWatch({ control, name: 'senderPhone' });
  const senderUserId = useWatch({ control, name: 'sender_user_uuid' });
  const audienceType = useWatch({ control, name: 'audience_type' });
  const sendNotification = useWatch({ control, name: 'sendNotification' });

  const resolveUser = useResolveUserByPhone();

  const { can } = useRoles();

  // A group transfer is picked out of an uploaded file, which is the preview
  // endpoint's job — without it the option leads nowhere, so it is not offered.
  const audienceOptions = MANUAL_TRANSFER_AUDIENCE.filter(
    ({ value }) =>
      value !== ManualTransferAudienceType.GROUP ||
      can(PERM.marketingPreviewManualTransferRecipients)
  );

  // Start fresh on every open so nothing lingers after a backdrop/escape close.
  useEffect(() => {
    if (open) {
      methods.reset(manualTransferDefaults);
      resetConfirmation();
      setPayload(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The lookup only fires on a complete number, so editing a resolved phone back
  // into a partial one would otherwise leave the old account behind.
  useEffect(() => {
    if (senderUserId && !isCompleteIranMobile(senderPhone)) {
      setValue('sender_user_uuid', '', { shouldValidate: true });
    }
  }, [senderPhone, senderUserId, setValue]);

  // Each audience fills the recipients list its own way, so switching between
  // them drops what the other one had gathered.
  useEffect(() => {
    setValue('recipients', []);
    setValue('recipients_file', null);
    setValue('recipientPhone', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audienceType]);

  const onValidateSender = useCallback(
    async (phoneNumber: string) => {
      const user = await resolveUser(phoneNumber);
      setValue('sender_user_uuid', user?.id ?? '', { shouldValidate: true });
      return user?.fullName ?? null;
    },
    [resolveUser, setValue]
  );

  const onReview = methods.handleSubmit(async (values) => {
    const recipients = (values.recipients ?? []) as ManualTransferRecipientValue[];

    const body: ManualTransferRestInputDTOV1 = {
      title: values.title as string,
      description: values.description || null,
      sender_user_uuid: values.sender_user_uuid,
      currency_type: values.currency_type as CurrencyType,
      amount_per_recipient: values.amount_per_recipient as string,
      manual_transfer_type: values.manual_transfer_type as ManualTransferType,
      notification_type: values.sendNotification
        ? ((values.notification_type || null) as NotificationType | null)
        : null,
      audience_type: values.audience_type as ManualTransferAudienceTypeValue,
      max_total_amount: (values.max_total_amount as string) || null,
      recipient_user_uuids: recipients.map(({ userId }) => userId),
    };

    try {
      await confirmTransfer(body);
      // Held as it was sent: the execution must not re-read a form the admin
      // could have edited behind the summary.
      setPayload(body);
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  const onExecute = async () => {
    if (!payload) return;

    try {
      const result = await executeTransfer(payload);
      toast.success(tMessages('manual-transfer.executed', { count: result.recipient_count }));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  };

  const isReviewing = !!confirmation && !!payload;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isReviewing ? t('manual-transfer.review') : t('manual-transfer.create-title')}
      </DialogTitle>

      {isReviewing ? (
        <>
          <DialogContent>
            <TransferReview confirmation={confirmation} />
          </DialogContent>
          <DialogActions>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button
                variant="outlined"
                onClick={() => {
                  resetConfirmation();
                  setPayload(null);
                }}
              >
                {t('manual-transfer.back-to-form')}
              </Button>
              <Button variant="contained" loading={isExecuting} onClick={() => void onExecute()}>
                {t('manual-transfer.confirm-and-send')}
              </Button>
            </Stack>
          </DialogActions>
        </>
      ) : (
        <Form methods={methods} onSubmit={onReview}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid size={12}>
                <Field.Text name="title" label={t('manual-transfer.transfer-title')} required />
              </Grid>
              <Grid size={12}>
                <Field.Text
                  name="description"
                  label={t('manual-transfer.description')}
                  multiline
                  minRows={2}
                  maxRows={4}
                />
              </Grid>
              <Grid size={12}>
                <Field.PhoneUser
                  name="senderPhone"
                  label={t('manual-transfer.sender')}
                  onValidateUser={onValidateSender}
                  notFoundText={t('manual-transfer.sender-not-found')}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrenciesAutoComplete
                  name="currency_type"
                  label={t('currency')}
                  valueKey="code"
                  slotProps={{ textField: { required: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Text
                  name="amount_per_recipient"
                  type="number"
                  label={t('manual-transfer.amount-per-recipient')}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select
                  name="manual_transfer_type"
                  label={t('manual-transfer.transfer-type')}
                >
                  {MANUAL_TRANSFER_TYPE.map(({ label, value }) => (
                    <MenuItem key={value} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {/* The ceiling the confirmation warns against — the transfer is
                    still allowed through, so it is optional. */}
                <Field.Text
                  name="max_total_amount"
                  type="number"
                  label={t('manual-transfer.max-total-amount')}
                />
              </Grid>
              <Grid size={12}>
                <Field.Select name="audience_type" label={t('manual-transfer.audience-type')}>
                  {audienceOptions.map(({ label, value }) => (
                    <MenuItem key={value} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>

              <RecipientsPicker />

              {/* The API models the announcement as a single nullable type; the
                  design splits it into a toggle plus a type. */}
              <Grid size={12}>
                <Stack
                  direction="row"
                  spacing={{ xs: 0, md: 1 }}
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >
                  <Field.Switch
                    name="sendNotification"
                    label={
                      <Label color={sendNotification ? 'success' : 'default'} variant="soft">
                        {t('manual-transfer.send-notification')}
                      </Label>
                    }
                    labelPlacement="start"
                  />
                  {sendNotification && (
                    <Field.Select
                      name="notification_type"
                      label={t('manual-transfer.notification-type')}
                      fullWidth
                    >
                      {MANUAL_TRANSFER_NOTIFICATION_TYPE.map(({ label, value }) => (
                        <MenuItem key={value} value={value}>
                          {t(label)}
                        </MenuItem>
                      ))}
                    </Field.Select>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button variant="outlined" onClick={onClose}>
                {t('cancel')}
              </Button>
              <Button variant="contained" type="submit" loading={isConfirming}>
                {t('manual-transfer.review')}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
