import type {
  CurrencyType,
  ManualTransferAudienceType as ManualTransferAudienceTypeValue,
  ManualTransferRestInputDTOV1,
  ManualTransferType as ManualTransferTypeValue,
  NotificationType,
} from '@/api/generated/api';
import type { MappedManualTransferConfirmation } from '@/domains/marketing/mappers/manual-transfer.mapper';
import type { ManualTransferFormValues } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { ManualTransferAudienceType, ManualTransferType } from '@/api/generated/api';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { useConfirmManualTransfer } from '@/domains/marketing/hooks/useConfirmManualTransfer';
import { useExecuteManualTransfer } from '@/domains/marketing/hooks/useExecuteManualTransfer';
import { usePreviewManualTransferRecipients } from '@/domains/marketing/hooks/usePreviewManualTransferRecipients';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { Iconify } from '@/components/iconify';
import { toast } from '@/components/snackbar';
import { ToggleRow } from '@/components/toggle-row';
import { MANUAL_TRANSFER_NOTIFICATION_TYPE } from '@/constants/selects';

import { getManualTransferSchema, manualTransferDefaults } from '../../schema';
import { AudienceTabs } from './audience-tabs';
import { getReviewIssues, TransferReview } from './transfer-review';

// ----------------------------------------------------------------------

/** The spreadsheet formats a recipients list may be handed over in. */
const RECIPIENTS_FILE_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

interface CreateManualTransferModalProps {
  open: boolean;
  onClose: () => void;
}

// ----------------------------------------------------------------------

/**
 * Money leaves an account here, so the dialog is two steps rather than one: the
 * form is answered by `/confirmation`, which prices the transfer and reports the
 * sender's balance, and only the button under that summary executes it. Both
 * endpoints take the same body, so what is reviewed is exactly what is sent.
 *
 * A group transfer resolves its file on the way: «ادامه» first sends it to the
 * preview endpoint, and the accounts it names become the body's recipients.
 */
export const CreateManualTransferModal: FC<CreateManualTransferModalProps> = ({
  open,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { can } = useRoles();

  // The body the confirmation was asked about, and its answer. Both are held in
  // state rather than read off the mutations: a removal re-prices the transfer,
  // and a mutation drops its previous answer the moment it is called again —
  // the review would flash back to the form while the new totals are fetched.
  const [payload, setPayload] = useState<ManualTransferRestInputDTOV1 | null>(null);
  const [confirmation, setConfirmation] = useState<MappedManualTransferConfirmation | null>(null);
  const [unresolvedCount, setUnresolvedCount] = useState(0);

  const { mutateAsync: previewRecipients, isPending: isPreviewing } =
    usePreviewManualTransferRecipients();
  const { mutateAsync: confirmTransfer, isPending: isConfirming } = useConfirmManualTransfer();
  const { mutateAsync: executeTransfer, isPending: isExecuting } = useExecuteManualTransfer();

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getManualTransferSchema(t), [t]);

  const methods = useForm<ManualTransferFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: manualTransferDefaults,
  });

  const { control, setValue, clearErrors } = methods;

  const audienceType = useWatch({ control, name: 'audience_type' });
  const sendNotification = useWatch({ control, name: 'sendNotification' });

  const isGroup = audienceType === ManualTransferAudienceType.GROUP;

  // A group transfer is picked out of an uploaded file, which is the preview
  // endpoint's job — without it that side leads nowhere, so it is not offered.
  const canTransferToGroup = can(PERM.marketingPreviewManualTransferRecipients);

  // Start fresh on every open so nothing lingers after a backdrop/escape close.
  useEffect(() => {
    if (open) {
      methods.reset(manualTransferDefaults);
      setPayload(null);
      setConfirmation(null);
      setUnresolvedCount(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Each audience names its recipients its own way, so switching between them
  // drops what the other one had gathered.
  useEffect(() => {
    setValue('recipientUserUuid', '');
    setValue('recipients_file', null);
    setValue('max_total_amount', '');
    clearErrors(['recipientUserUuid', 'recipients_file', 'max_total_amount']);
  }, [audienceType, setValue, clearErrors]);

  const onContinue = methods.handleSubmit(async (values) => {
    const isGroupTransfer = values.audience_type === ManualTransferAudienceType.GROUP;

    try {
      let recipientUserUuids = [values.recipientUserUuid?.trim() ?? ''];
      let unresolved = 0;

      if (isGroupTransfer) {
        const preview = await previewRecipients(values.recipients_file as File);

        if (!preview.recipients.length) {
          toast.error(tMessages('manual-transfer.no-recipients-resolved'));
          return;
        }

        recipientUserUuids = preview.recipients.map(({ user_uuid }) => user_uuid);
        unresolved = preview.unresolved_rows.length;
      }

      const body: ManualTransferRestInputDTOV1 = {
        title: values.title as string,
        description: values.description || null,
        sender_user_uuid: values.sender_user_uuid.trim(),
        currency_type: values.currency_type as CurrencyType,
        amount_per_recipient: values.amount_per_recipient as string,
        manual_transfer_type: values.manual_transfer_type as ManualTransferTypeValue,
        notification_type: values.sendNotification
          ? ((values.notification_type || null) as NotificationType | null)
          : null,
        audience_type: values.audience_type as ManualTransferAudienceTypeValue,
        // A ceiling over one recipient is just the amount again — only a group has one.
        max_total_amount: isGroupTransfer ? (values.max_total_amount as string) || null : null,
        recipient_user_uuids: recipientUserUuids,
      };

      setConfirmation(await confirmTransfer(body));
      // Held as it was sent: the execution must not re-read a form the admin
      // could have edited behind the summary.
      setPayload(body);
      setUnresolvedCount(unresolved);
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  // Dropping a recipient changes the totals, so the smaller list is priced
  // again rather than worked out here — the review keeps showing the backend's
  // own figures.
  const handleRemoveRecipient = async (userUuid: string) => {
    if (!payload) return;

    const next: ManualTransferRestInputDTOV1 = {
      ...payload,
      recipient_user_uuids: payload.recipient_user_uuids.filter((uuid) => uuid !== userUuid),
    };

    try {
      setConfirmation(await confirmTransfer(next));
      setPayload(next);
    } catch {
      // global toast handled by the axios interceptor
    }
  };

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

  const backToForm = () => {
    setConfirmation(null);
    setPayload(null);
  };

  const isReviewing = !!confirmation && !!payload;
  const { isCapExceeded, isInsufficient } = confirmation
    ? getReviewIssues(confirmation)
    : { isCapExceeded: false, isInsufficient: false };

  const reviewTitle =
    payload?.audience_type === ManualTransferAudienceType.GROUP
      ? t('manual-transfer.recipients-title')
      : t('manual-transfer.confirm-title');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{isReviewing ? reviewTitle : t('manual-transfer.create-title')}</DialogTitle>

      {isReviewing ? (
        <>
          <DialogContent>
            <TransferReview
              confirmation={confirmation}
              audienceType={payload.audience_type}
              unresolvedCount={unresolvedCount}
              isUpdating={isConfirming}
              onRemoveRecipient={(userUuid) => void handleRemoveRecipient(userUuid)}
            />
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" disabled={isExecuting} onClick={backToForm}>
              {t('back')}
            </Button>
            <Button
              variant="contained"
              loading={isExecuting}
              disabled={isConfirming || isCapExceeded || isInsufficient}
              onClick={() => void onExecute()}
            >
              {t('manual-transfer.transfer')}
            </Button>
          </DialogActions>
        </>
      ) : (
        <Form methods={methods} onSubmit={onContinue}>
          <DialogContent>
            <Stack sx={{ gap: 3, pt: 1 }}>
              <Field.Text name="title" label={t('manual-transfer.transfer-name')} />
              <Field.Text
                name="description"
                label={t('manual-transfer.description')}
                multiline
                minRows={4}
                maxRows={6}
              />
              <Field.Text
                name="sender_user_uuid"
                label={t('manual-transfer.source-id')}
                placeholder={t('uuid')}
              />

              <Grid container spacing={2}>
                <Grid size={6}>
                  <CurrenciesAutoComplete
                    name="currency_type"
                    label={t('currency')}
                    valueKey="code"
                  />
                </Grid>
                <Grid size={6}>
                  <Field.Text
                    name="amount_per_recipient"
                    type="number"
                    label={t('manual-transfer.transfer-amount')}
                  />
                </Grid>
              </Grid>

              <ToggleRow
                name="manual_transfer_type"
                label={t('manual-transfer.send-as-reward')}
                activeValue={ManualTransferType.REWARD}
                inactiveValue={ManualTransferType.NORMAL}
              />

              <ToggleRow name="sendNotification" label={t('manual-transfer.send-notification')} />
              {/* The toggle alone cannot be sent — the endpoint wants to know which
                  announcement to make. */}
              {sendNotification && (
                <Field.Select
                  name="notification_type"
                  label={t('manual-transfer.notification-type')}
                >
                  {MANUAL_TRANSFER_NOTIFICATION_TYPE.map(({ label, value }) => (
                    <MenuItem key={value} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              )}

              {canTransferToGroup && <AudienceTabs name="audience_type" />}

              {isGroup ? (
                <>
                  <Field.Text
                    name="max_total_amount"
                    type="number"
                    label={t('manual-transfer.total-cap')}
                  />
                  <Field.Upload
                    name="recipients_file"
                    accept={RECIPIENTS_FILE_ACCEPT}
                    sx={{ minHeight: 116, p: 2.5, bgcolor: 'transparent', borderRadius: 1.5 }}
                    placeholder={
                      <Stack sx={{ alignItems: 'center', gap: 0.5, textAlign: 'center' }}>
                        <Iconify
                          icon="eva:cloud-upload-fill"
                          width={40}
                          sx={{ color: 'text.disabled' }}
                        />
                        <Typography variant="subtitle2">
                          {t('manual-transfer.upload-recipients')}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                          {t('manual-transfer.upload-target-users')}
                        </Typography>
                      </Stack>
                    }
                  />
                </>
              ) : (
                <Field.Text
                  name="recipientUserUuid"
                  label={t('manual-transfer.destination-account')}
                  placeholder={t('uuid')}
                />
              )}
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" loading={isPreviewing || isConfirming}>
              {t('continue')}
            </Button>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
