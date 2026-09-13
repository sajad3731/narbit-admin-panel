import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import {
  ManualTransferAudienceType,
  ManualTransferType,
  NotificationType,
} from '@/api/generated/api';
import { type TranslateFn } from '@/types/schema.types';

// ----------------------------------------------------------------------
// Filters — the list toolbar.
//
// One search box and nothing else. It is not named after a query param: the
// detector splits it into `search` (title and description) or
// `recipient_phone_number`, depending on what was typed.

export const getManualTransfersFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
  });
};

export type ManualTransfersFiltersValues = z.infer<
  ReturnType<typeof getManualTransfersFiltersSchema>
>;

export const manualTransfersFiltersDefaults: ManualTransfersFiltersValues = {
  search: '',
};

// ----------------------------------------------------------------------
// Create.
//
// Both ends of the transfer are typed in as user ids. An individual transfer
// names its one recipient here; a group one names them in an uploaded file,
// which the preview endpoint resolves when the admin moves on to the review —
// so `recipient_user_uuids` is only put together on submit.

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getManualTransferSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      title: schemaUtils.string(),
      description: z.string().optional().nullable(),
      sender_user_uuid: z
        .string()
        .trim()
        .min(1, { error: t('field-required') })
        .regex(UUID_PATTERN, { error: t('manual-transfer.invalid-uuid') }),
      currency_type: z.string().min(1, { error: t('field-required') }),
      amount_per_recipient: schemaUtils.requiredNumberInput({ min: 0 }),
      manual_transfer_type: schemaUtils.enum(ManualTransferType),
      /** The API models the announcement as a nullable type; the form splits it into a toggle plus a type. */
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      audience_type: schemaUtils.enum(ManualTransferAudienceType),
      /** The one account an individual transfer pays. Form-only, so the key is ours. */
      recipientUserUuid: z.string().optional(),
      /** The ceiling across a group — the confirmation warns when the total crosses it. */
      max_total_amount: schemaUtils.numberInput({ min: 0 }),
      recipients_file: schemaUtils.file(),
    })
    .superRefine((values, ctx) => {
      if (values.audience_type === ManualTransferAudienceType.INDIVIDUAL) {
        const recipient = values.recipientUserUuid?.trim() ?? '';

        if (!recipient) {
          ctx.addIssue({ code: 'custom', path: ['recipientUserUuid'], message: t('field-required') });
        } else if (!UUID_PATTERN.test(recipient)) {
          ctx.addIssue({
            code: 'custom',
            path: ['recipientUserUuid'],
            message: t('manual-transfer.invalid-uuid'),
          });
        }
      } else if (!values.recipients_file) {
        ctx.addIssue({
          code: 'custom',
          path: ['recipients_file'],
          message: t('manual-transfer.file-required'),
        });
      }

      if (values.sendNotification && !values.notification_type) {
        ctx.addIssue({ code: 'custom', path: ['notification_type'], message: t('field-required') });
      }
    });
};

export type ManualTransferFormValues = z.input<ReturnType<typeof getManualTransferSchema>>;

export const manualTransferDefaults: ManualTransferFormValues = {
  title: '',
  description: '',
  sender_user_uuid: '',
  currency_type: '',
  amount_per_recipient: '',
  manual_transfer_type: ManualTransferType.NORMAL,
  sendNotification: false,
  // The announcement money sent by hand almost always goes out as — switching
  // the toggle on is then the whole job.
  notification_type: NotificationType.MANUAL_TRANSFER,
  audience_type: ManualTransferAudienceType.INDIVIDUAL,
  recipientUserUuid: '',
  max_total_amount: '',
  recipients_file: null,
};

// ----------------------------------------------------------------------
// The recipients list of one transfer, in the details dialog.

export const getTransferRecipientsSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
  });
};

export type TransferRecipientsFormValues = z.input<ReturnType<typeof getTransferRecipientsSchema>>;

export const transferRecipientsDefaults: TransferRecipientsFormValues = {
  search: '',
};
