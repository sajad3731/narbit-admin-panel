import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import {
  CurrencyType,
  ManualTransferAudienceType,
  ManualTransferType,
  NotificationType,
} from '@/api/generated/api';
import { type TranslateFn } from '@/types/schema.types';

// ----------------------------------------------------------------------
// Filters — the list toolbar.
//
// The field names are the API's own param names, so `useTableSearchParams` can
// hand them straight to the search endpoint with no translation step. The one
// exception is the search box, which the detector splits into `search` (title
// and description) or `recipient_phone_number` depending on what was typed.

export const getManualTransfersFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      search: optionalField(schemaUtils.string()).nullable(),
      currency_types: z.array(schemaUtils.enum(CurrencyType)).nullable(),
      manual_transfer_types: z.array(schemaUtils.enum(ManualTransferType)).nullable(),
      audience_types: z.array(schemaUtils.enum(ManualTransferAudienceType)).nullable(),
    })
    .extend(schemaUtils.dateRange('created_at_from', 'created_at_to'))
    .superRefine(schemaUtils.dateRangeRefine('created_at_from', 'created_at_to'));
};

export type ManualTransfersFiltersValues = z.infer<
  ReturnType<typeof getManualTransfersFiltersSchema>
>;

export const manualTransfersFiltersDefaults: ManualTransfersFiltersValues = {
  search: '',
  currency_types: null,
  manual_transfer_types: null,
  audience_types: null,
  created_at_from: null,
  created_at_to: null,
};

// ----------------------------------------------------------------------
// Create.
//
// The recipients are held as resolved accounts rather than as the uuids the
// endpoint takes: the form has to show who was picked, and the review step has
// to name them. `recipient_user_uuids` is read off this list on submit.

/** One picked recipient. Form-only state, so the keys are ours. */
const recipientSchema = z.object({
  userId: z.string(),
  phone: z.string(),
  fullName: z.string(),
});

export type ManualTransferRecipientValue = z.infer<typeof recipientSchema>;

export const getManualTransferSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      title: schemaUtils.string(),
      description: z.string().optional().nullable(),
      /** Typed by the admin; `sender_user_uuid` is what the lookup resolves it to. */
      senderPhone: z.string().optional(),
      sender_user_uuid: z.string().min(1, { error: t('field-required') }),
      currency_type: z.string().min(1, { error: t('field-required') }),
      amount_per_recipient: schemaUtils.requiredNumberInput({ min: 0 }),
      max_total_amount: schemaUtils.numberInput({ min: 0 }),
      manual_transfer_type: schemaUtils.enum(ManualTransferType),
      audience_type: schemaUtils.enum(ManualTransferAudienceType),
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      /** The phone being typed into the "add recipient" field — never sent. */
      recipientPhone: z.string().optional(),
      recipients: z.array(recipientSchema),
      recipients_file: schemaUtils.file(),
    })
    .superRefine((values, ctx) => {
      // Both audiences end up as a list of accounts; only the way of filling it
      // in differs, so the one rule that matters is that it isn't empty.
      if (!values.recipients.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['recipients'],
          message: t('manual-transfer.recipients-required'),
        });
      }

      if (values.sendNotification && !values.notification_type) {
        ctx.addIssue({
          code: 'custom',
          path: ['notification_type'],
          message: t('field-required'),
        });
      }
    });
};

export type ManualTransferFormValues = z.input<ReturnType<typeof getManualTransferSchema>>;

export const manualTransferDefaults: ManualTransferFormValues = {
  title: '',
  description: '',
  senderPhone: '',
  sender_user_uuid: '',
  currency_type: '',
  amount_per_recipient: '',
  max_total_amount: '',
  manual_transfer_type: ManualTransferType.NORMAL,
  audience_type: ManualTransferAudienceType.INDIVIDUAL,
  sendNotification: false,
  notification_type: '',
  recipientPhone: '',
  recipients: [],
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
