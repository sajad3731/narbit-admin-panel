import type {
  CurrencyMeta,
  CurrencyType,
  ManualTransferConfirmationOutputDTOV1,
  ManualTransferDetailOutputDTOV1,
  ManualTransferRecipientOutputDTOV1,
  ManualTransferRestInputDTOV1,
  ManualTransferUserSummaryOutputDTOV1,
  PreviewManualTransferRecipientsOutputDTOV1,
} from '@/api/generated/api';

import {
  formatAmountByCurrency,
  normalizeAndTrimDecimal,
  removePhoneCountryPrefix,
  toRialByCurrency,
} from '@/utils/number';

// ----------------------------------------------------------------------------- //
// What goes out.

/**
 * Amounts are sent as decimal strings, never numbers: a rial value is the toman
 * value ×10, which is exactly where a JS number starts losing precision.
 */
const toAmountString = (value: number | string | null | undefined): string | null =>
  value == null || value === '' ? null : normalizeAndTrimDecimal(String(value));

/**
 * Only the amounts are touched — they are typed in display units and the
 * endpoint stores rial. The confirmation and the execution take the very same
 * body, so both go through here and the admin confirms what is then sent.
 */
export const mapManualTransferInput = (
  input: ManualTransferRestInputDTOV1
): ManualTransferRestInputDTOV1 => ({
  ...input,
  amount_per_recipient:
    toRialByCurrency(toAmountString(input.amount_per_recipient), input.currency_type) ?? '',
  max_total_amount: toRialByCurrency(toAmountString(input.max_total_amount), input.currency_type),
});

// ----------------------------------------------------------------------------- //
// What comes back.

/** Sender and recipients alike — only the number is put back into local form. */
const mapUserSummary = (user: ManualTransferUserSummaryOutputDTOV1) => ({
  ...user,
  phone_number: removePhoneCountryPrefix(user.phone_number),
});

export type MappedManualTransferUser = ReturnType<typeof mapUserSummary>;

// ----------------------------------------------------------------------------- //

/**
 * The transfer itself, keyed by `id`, with the amounts in display units. Every
 * amount is formatted by the transfer's own currency code, so a crypto transfer
 * keeps its decimals and an IRR one reads in whole toman.
 */
export type MappedManualTransferDetail = Omit<
  ManualTransferDetailOutputDTOV1,
  'manual_transfer_uuid' | 'sender'
> & { id: string; sender: MappedManualTransferUser };

export const mapManualTransferDetail = ({
  manual_transfer_uuid,
  ...transfer
}: ManualTransferDetailOutputDTOV1): MappedManualTransferDetail => ({
  ...transfer,
  id: manual_transfer_uuid,
  sender: mapUserSummary(transfer.sender),
  amount_per_recipient: formatAmountByCurrency(
    transfer.amount_per_recipient,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
  total_amount: formatAmountByCurrency(
    transfer.total_amount,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
  max_total_amount: formatAmountByCurrency(
    transfer.max_total_amount,
    transfer.currency_type,
    transfer.currency_type_meta
  ),
});

// ----------------------------------------------------------------------------- //

/** One paid recipient, keyed by `id`. */
export type MappedManualTransferRecipient = Omit<
  ManualTransferRecipientOutputDTOV1,
  'manual_transfer_recipient_uuid'
> & { id: string };

/**
 * The recipient rows carry an amount but no currency of their own — every one
 * of them was paid the transfer's `amount_per_recipient` — so the currency comes
 * from the transfer the list was opened from. The code is required: a missing
 * one would read as rial and cut a crypto amount to a whole number.
 */
export const mapManualTransferRecipient = (
  { manual_transfer_recipient_uuid, ...recipient }: ManualTransferRecipientOutputDTOV1,
  currencyType: CurrencyType,
  currencyMeta?: CurrencyMeta | null
): MappedManualTransferRecipient => ({
  ...recipient,
  id: manual_transfer_recipient_uuid,
  phone_number: removePhoneCountryPrefix(recipient.phone_number),
  amount: formatAmountByCurrency(recipient.amount, currencyType, currencyMeta),
});

// ----------------------------------------------------------------------------- //

/** The dry run: what the transfer would cost and whether the sender can cover it. */
export type MappedManualTransferConfirmation = Omit<
  ManualTransferConfirmationOutputDTOV1,
  'sender' | 'recipients'
> & { sender: MappedManualTransferUser; recipients: MappedManualTransferUser[] };

export const mapManualTransferConfirmation = (
  confirmation: ManualTransferConfirmationOutputDTOV1
): MappedManualTransferConfirmation => ({
  ...confirmation,
  sender: mapUserSummary(confirmation.sender),
  recipients: confirmation.recipients.map(mapUserSummary),
  amount_per_recipient: formatAmountByCurrency(
    confirmation.amount_per_recipient,
    confirmation.currency_type,
    confirmation.currency_type_meta
  ),
  total_amount: formatAmountByCurrency(
    confirmation.total_amount,
    confirmation.currency_type,
    confirmation.currency_type_meta
  ),
  max_total_amount: formatAmountByCurrency(
    confirmation.max_total_amount,
    confirmation.currency_type,
    confirmation.currency_type_meta
  ),
  // The balance is held in the same currency the transfer pays out in.
  sender_available_balance: formatAmountByCurrency(
    confirmation.sender_available_balance,
    confirmation.currency_type,
    confirmation.currency_type_meta
  ),
});

// ----------------------------------------------------------------------------- //

/** What the uploaded CSV resolved to, before anything is sent. */
export type MappedRecipientsPreview = Omit<
  PreviewManualTransferRecipientsOutputDTOV1,
  'recipients'
> & { recipients: MappedManualTransferUser[] };

export const mapRecipientsPreview = (
  preview: PreviewManualTransferRecipientsOutputDTOV1
): MappedRecipientsPreview => ({
  ...preview,
  recipients: preview.recipients.map(mapUserSummary),
});
