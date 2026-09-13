import type { MappedManualTransferConfirmation } from '@/domains/marketing/mappers/manual-transfer.mapper';
import type { FC } from 'react';

import { useState } from 'react';

import { X } from 'lucide-react';

import { Alert, Box, IconButton, Stack } from '@mui/material';

import { subtractDecimalStrings } from '@/utils/number';
import { fullNameCreator } from '@/utils/string';

import { useTranslate } from '@/locales';

import { ManualTransferAudienceType } from '@/api/generated/api';

import { RecipientRow } from '../recipient-row';
import { TransferHeading, TransferSummary } from '../transfer-summary';

// ----------------------------------------------------------------------

/**
 * What stops the transfer button. The cap is the backend's own verdict; the
 * balance comes back as a figure rather than a verdict, so the shortfall is
 * worked out on the strings — a rial balance is far past where a JS number
 * stops being exact.
 */
export const getReviewIssues = (confirmation: MappedManualTransferConfirmation) => {
  const shortfall = subtractDecimalStrings(
    confirmation.sender_available_balance,
    confirmation.total_amount
  );

  return {
    isCapExceeded: confirmation.warning === 'MAX_TOTAL_AMOUNT_EXCEEDED',
    isInsufficient: !!shortfall?.startsWith('-'),
  };
};

// ----------------------------------------------------------------------

type AlertKey = 'unresolved' | 'cap' | 'balance';

interface TransferReviewProps {
  confirmation: MappedManualTransferConfirmation;
  audienceType: ManualTransferAudienceType;
  /** Rows of the uploaded file that matched no account and were left out. */
  unresolvedCount: number;
  /** A removal is being re-priced — the list waits for the new totals. */
  isUpdating: boolean;
  onRemoveRecipient: (userUuid: string) => void;
}

// ----------------------------------------------------------------------

/**
 * The dry run, as the endpoint answered it. Every figure here comes back from
 * `/confirmation` rather than from the form, so what the admin approves is what
 * the backend computed — the same body then goes to the execute endpoint.
 */
export const TransferReview: FC<TransferReviewProps> = ({
  confirmation,
  audienceType,
  unresolvedCount,
  isUpdating,
  onRemoveRecipient,
}) => {
  const { t } = useTranslate('common');

  const [dismissed, setDismissed] = useState<Record<AlertKey, boolean>>({
    unresolved: false,
    cap: false,
    balance: false,
  });

  const dismiss = (key: AlertKey) => () => setDismissed((prev) => ({ ...prev, [key]: true }));

  const { isCapExceeded, isInsufficient } = getReviewIssues(confirmation);

  const isGroup = audienceType === ManualTransferAudienceType.GROUP;
  // A transfer needs somebody to pay, so the last recipient cannot be dropped.
  const canRemove = isGroup && confirmation.recipients.length > 1;

  return (
    <Stack sx={{ gap: 3 }} className="ss02">
      {/* The group review is about who gets paid; the heading is left to the
          single-recipient one, where there is no list to take its place. */}
      {!isGroup && (
        <TransferHeading title={confirmation.title} description={confirmation.description} />
      )}

      <TransferSummary
        error={isCapExceeded}
        summary={{
          recipientCount: confirmation.recipient_count,
          amountPerRecipient: confirmation.amount_per_recipient,
          totalAmount: confirmation.total_amount,
          maxTotalAmount: confirmation.max_total_amount,
          isReward: confirmation.is_reward,
          isNotificationEnabled: confirmation.is_notification_enabled,
          currencyType: confirmation.currency_type,
          currencyName: confirmation.currency_type_meta?.persian_name,
          senderUserUuid: confirmation.sender.user_uuid,
        }}
      />

      {!!unresolvedCount && !dismissed.unresolved && (
        <Alert severity="warning" onClose={dismiss('unresolved')}>
          {t('manual-transfer.users-removed-mismatch', { count: unresolvedCount })}
        </Alert>
      )}
      {isCapExceeded && !dismissed.cap && (
        <Alert severity="error" onClose={dismiss('cap')}>
          {t('manual-transfer.total-exceeds-cap')}
        </Alert>
      )}
      {isInsufficient && !dismissed.balance && (
        <Alert severity="error" onClose={dismiss('balance')}>
          {t('manual-transfer.insufficient-balance')}
        </Alert>
      )}

      <Box
        sx={{
          maxHeight: 400,
          overflowY: 'auto',
          opacity: isUpdating ? 0.48 : 1,
          transition: (theme) => theme.transitions.create('opacity'),
        }}
      >
        {confirmation.recipients.map((recipient) => (
          <RecipientRow
            key={recipient.user_uuid}
            fullName={fullNameCreator(recipient.first_name, recipient.last_name)}
            phoneNumber={recipient.phone_number}
            action={
              canRemove && (
                <IconButton
                  aria-label={t('manual-transfer.remove-recipient')}
                  disabled={isUpdating}
                  onClick={() => onRemoveRecipient(recipient.user_uuid)}
                >
                  <X size={24} />
                </IconButton>
              )
            }
          />
        ))}
      </Box>
    </Stack>
  );
};
