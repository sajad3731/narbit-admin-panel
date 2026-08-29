import type { ManualTransferFormValues, ManualTransferRecipientValue } from '../../schema';
import type { FC } from 'react';

import { useCallback } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { CirclePlus, Trash2 } from 'lucide-react';

import { Alert, Button, Divider, Grid, IconButton, Stack, Typography, alpha } from '@mui/material';

import { useTranslate } from '@/locales';

import { isCompleteIranMobile, removePhoneCountryPrefix } from '@/utils/number';
import { fullNameCreator } from '@/utils/string';

import { usePreviewManualTransferRecipients } from '@/domains/marketing/hooks/usePreviewManualTransferRecipients';
import { useResolveUserByPhone } from '@/domains/user/hooks/useResolveUserByPhone';

import { Field } from '@/components/hook-form';

import { ManualTransferAudienceType } from '@/api/generated/api';

// ----------------------------------------------------------------------

/** The spreadsheet formats a recipients list may be handed over in. */
const RECIPIENTS_FILE_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

// ----------------------------------------------------------------------

interface RecipientsListProps {
  recipients: ManualTransferRecipientValue[];
  onRemove?: (userId: string) => void;
}

/** Who the transfer would pay, however they were picked. */
const RecipientsList: FC<RecipientsListProps> = ({ recipients, onRemove }) => {
  const { t } = useTranslate('common');

  if (!recipients.length) return null;

  return (
    <Stack
      divider={<Divider />}
      sx={{ maxHeight: 220, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
    >
      {recipients.map((recipient) => (
        <Stack
          key={recipient.userId}
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, px: 2, py: 1 }}
        >
          <Stack direction="column">
            <Typography variant="body2">{recipient.fullName || '-'}</Typography>
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {recipient.phone}
            </Typography>
          </Stack>
          {onRemove && (
            <IconButton
              size="small"
              aria-label={t('delete')}
              onClick={() => onRemove(recipient.userId)}
            >
              <Trash2 size={16} />
            </IconButton>
          )}
        </Stack>
      ))}
    </Stack>
  );
};

// ----------------------------------------------------------------------

/**
 * Who gets paid. The endpoint only ever takes a list of accounts; the audience
 * decides how that list is filled — typed in one number at a time, or resolved
 * from an uploaded CSV. Either way it lands in the same `recipients` field, so
 * the review step and the submit read one place.
 */
export const RecipientsPicker: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { control, setValue, getValues, formState } = useFormContext<ManualTransferFormValues>();

  const audienceType = useWatch({ control, name: 'audience_type' });
  const recipients = useWatch({ control, name: 'recipients' }) ?? [];
  const recipientPhone = useWatch({ control, name: 'recipientPhone' });
  const file = useWatch({ control, name: 'recipients_file' });

  const resolveUser = useResolveUserByPhone();
  const {
    mutateAsync: previewRecipients,
    isPending: isPreviewing,
    data: preview,
    reset: resetPreview,
  } = usePreviewManualTransferRecipients();

  const isIndividual = audienceType === ManualTransferAudienceType.INDIVIDUAL;

  // The live decoration under the phone field — advisory only, exactly as on
  // the campaign sponsor field.
  const onValidateUser = useCallback(
    async (phoneNumber: string) => {
      const user = await resolveUser(phoneNumber);
      return user?.fullName ?? null;
    },
    [resolveUser]
  );

  const setRecipients = (next: ManualTransferRecipientValue[]) =>
    setValue('recipients', next, { shouldValidate: true, shouldDirty: true });

  const handleAdd = async () => {
    const phone = (recipientPhone ?? '').trim();
    if (!isCompleteIranMobile(phone)) return;

    const user = await resolveUser(phone);

    if (!user) {
      toast.error(t('manual-transfer.recipient-not-found'));
      return;
    }

    const current = getValues('recipients') ?? [];

    if (current.some((recipient) => recipient.userId === user.id)) {
      toast.warning(t('manual-transfer.recipient-duplicate'));
      return;
    }

    setRecipients([
      ...current,
      { userId: user.id, phone: removePhoneCountryPrefix(phone), fullName: user.fullName },
    ]);
    setValue('recipientPhone', '');
  };

  const handlePreview = async () => {
    if (!file) return;

    try {
      const result = await previewRecipients(file);

      setRecipients(
        result.recipients.map((recipient) => ({
          userId: recipient.user_uuid,
          phone: recipient.phone_number ?? '',
          fullName: fullNameCreator(recipient.first_name, recipient.last_name),
        }))
      );

      if (!result.recipients.length) {
        toast.error(tMessages('manual-transfer.no-recipients-resolved'));
      } else if (result.unresolved_rows.length) {
        // The file is usable — the rows it names that match no account are a
        // warning, not a failure, and they are listed underneath.
        toast.warning(
          tMessages('manual-transfer.unresolved-rows', { count: result.unresolved_rows.length })
        );
      }
    } catch {
      // global toast handled by the axios interceptor
    }
  };

  // A new file describes a new list: what the previous one resolved to must not
  // survive it, or the transfer would pay people the current file never named.
  const handleFileDelete = () => {
    setValue('recipients_file', null, { shouldValidate: true });
    setRecipients([]);
    resetPreview();
  };

  const recipientsError = formState.errors.recipients?.message;

  return (
    <>
      {isIndividual ? (
        <>
          <Grid size={{ xs: 12, sm: 8 }}>
            <Field.PhoneUser
              name="recipientPhone"
              label={t('manual-transfer.recipient-phone')}
              onValidateUser={onValidateUser}
              notFoundText={t('manual-transfer.recipient-not-found')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button
              fullWidth
              size="large"
              variant="outlined"
              startIcon={<CirclePlus size={18} />}
              disabled={!isCompleteIranMobile(recipientPhone ?? '')}
              onClick={() => void handleAdd()}
            >
              {t('manual-transfer.add-recipient')}
            </Button>
          </Grid>
        </>
      ) : (
        <>
          <Grid size={12}>
            <Field.Upload
              name="recipients_file"
              accept={RECIPIENTS_FILE_ACCEPT}
              onDelete={handleFileDelete}
              helperText={
                <Stack component="span" sx={{ gap: 0.25 }}>
                  <span>{t('manual-transfer.upload-recipients')}</span>
                  <span>{t('manual-transfer.upload-recipients-hint')}</span>
                </Stack>
              }
            />
          </Grid>
          <Grid size={12}>
            <Button
              fullWidth
              size="large"
              variant="outlined"
              disabled={!file}
              loading={isPreviewing}
              onClick={() => void handlePreview()}
            >
              {t('manual-transfer.preview-recipients')}
            </Button>
          </Grid>
        </>
      )}

      <Grid size={12}>
        <Stack sx={{ gap: 1 }}>
          <Typography variant="subtitle2">
            {`${t('manual-transfer.resolved-recipients')} (${recipients.length})`}
          </Typography>
          <RecipientsList
            recipients={recipients}
            onRemove={
              isIndividual
                ? (userId) =>
                    setRecipients(recipients.filter((recipient) => recipient.userId !== userId))
                : undefined
            }
          />
          {!!recipientsError && (
            <Typography variant="caption" sx={{ color: 'error.main' }}>
              {recipientsError}
            </Typography>
          )}
        </Stack>
      </Grid>

      {/* Rows the file named that matched no account. The transfer can still go
          ahead without them, so they are shown rather than blocking. */}
      {!isIndividual && !!preview?.unresolved_rows.length && (
        <Grid size={12}>
          <Alert
            severity="warning"
            sx={{ bgcolor: (theme) => alpha(theme.palette.warning.main, 0.08) }}
          >
            <Stack sx={{ gap: 0.5 }}>
              <Typography variant="subtitle2">
                {`${t('manual-transfer.unresolved-rows')} (${preview.unresolved_rows.length})`}
              </Typography>
              {preview.unresolved_rows.map((row) => (
                <Typography key={`${row.row_number}-${row.identifier}`} variant="caption">
                  {`${t('manual-transfer.row-number', { row: row.row_number })}: ${
                    row.identifier || '-'
                  } — ${t(`manual-transfer.unresolved-reasons.${row.reason}`)}`}
                </Typography>
              ))}
            </Stack>
          </Alert>
        </Grid>
      )}
    </>
  );
};
