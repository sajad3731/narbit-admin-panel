import dayjs from 'dayjs';
import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import {
  CampaignActionType,
  CampaignStatusType,
  GiftCodeStatusType,
  GiftCodeVariantType,
  NotificationType,
} from '@/api/generated/api';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';
import { type TranslateFn } from '@/types/schema.types';

/**
 * The redemption window, checked across both fields — an inverted window is a
 * 422 from the endpoint, which surfaces as an unattributed toast rather than an
 * error on the date that is wrong. `schemaUtils.date()` accepts a `Date` or a
 * string and the pickers hand back dayjs, so the comparison goes through dayjs
 * rather than assuming one shape.
 */
const refineWindow =
  (t: TranslateFn) =>
  (values: { started_at?: unknown; ended_at?: unknown }, ctx: z.RefinementCtx) => {
    const start = dayjs(values.started_at as never);
    const end = dayjs(values.ended_at as never);

    // Each field validates its own shape; this rule only speaks to the pair.
    if (!start.isValid() || !end.isValid() || end.isAfter(start)) return;

    ctx.addIssue({
      code: 'custom',
      path: ['ended_at'],
      message: t('date-end-before-start'),
    });
  };

// ----------------------------------------------------------------------
// Filters — the list toolbar above both tabs. The tab itself supplies the
// `gift_code_types` filter, so it isn't part of the form.
//
// The field names are the API's own param names, so `useTableSearchParams`
// can hand them straight to the search endpoint with no translation step.

export const getGiftCodesFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
    variant_types: z.array(schemaUtils.enum(GiftCodeVariantType)).nullable(),
    status_types: z.array(schemaUtils.enum(CampaignStatusType)).nullable(),
  });
};

export type GiftCodesFiltersValues = z.infer<ReturnType<typeof getGiftCodesFiltersSchema>>;

export const giftCodesFiltersDefaults: GiftCodesFiltersValues = {
  search: '',
  variant_types: null,
  status_types: null,
};

// ----------------------------------------------------------------------
// Create — static campaign (one shared code).
//
// Three rules the endpoint enforces, mirrored here so they surface as field
// errors instead of a 422: an equivalent code belongs to SOCIAL and only
// SOCIAL, an action may be omitted only by a SOCIAL campaign, and the audience
// choice decides whether a UTM name or a CSV of users has to come with it.

export const getStaticCampaignSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      variant_type: schemaUtils.enum(GiftCodeVariantType),
      code: z.string().min(1, { error: t('field-required') }),
      name: schemaUtils.string(),
      description: z.string().optional().nullable(),
      equivalent_code: z.string().optional(),
      currency_type: z.string().min(1, { error: t('field-required') }),
      reward_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      usage_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      started_at: schemaUtils.date(),
      ended_at: schemaUtils.date(),
      hasAction: z.boolean(),
      condition_action_type: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      /** Typed by the admin; `sponsor_user_uuid` is what the lookup resolves it to. */
      sponsorPhone: z.string().optional(),
      sponsor_user_uuid: z.string().optional(),
      audienceGroup: schemaUtils.enum(GiftAudienceGroup),
      newUserScope: z.union([schemaUtils.enum(GiftNewUserScope), z.literal('')]),
      existingUserScope: z.union([schemaUtils.enum(GiftExistingUserScope), z.literal('')]),
      utm_campaign: z.string().optional(),
      audience_file: schemaUtils.file(),
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      refineWindow(t)(values, ctx);

      if (values.variant_type === GiftCodeVariantType.SOCIAL && !values.equivalent_code?.trim()) {
        required('equivalent_code');
      }
      // Only a SOCIAL campaign may pay out with no strings attached.
      if (values.variant_type !== GiftCodeVariantType.SOCIAL && !values.condition_action_type) {
        ctx.addIssue({
          code: 'custom',
          path: ['hasAction'],
          message: t('gift.action-required-for-normal'),
        });
      }
      if (values.hasAction && !values.condition_action_type) required('condition_action_type');
      if (values.sponsorPhone?.trim() && !values.sponsor_user_uuid) {
        ctx.addIssue({
          code: 'custom',
          path: ['sponsorPhone'],
          message: t('gift.sponsor-not-found'),
        });
      }
      if (values.audienceGroup === GiftAudienceGroup.NEW) {
        if (!values.newUserScope) required('newUserScope');
        if (values.newUserScope === GiftNewUserScope.UTM_CAMPAIGN && !values.utm_campaign?.trim()) {
          required('utm_campaign');
        }
      }
      if (values.audienceGroup === GiftAudienceGroup.EXISTING) {
        if (!values.existingUserScope) required('existingUserScope');
        if (values.existingUserScope === GiftExistingUserScope.SPECIFIC && !values.audience_file) {
          required('audience_file');
        }
      }
      if (values.sendNotification && !values.notification_type) required('notification_type');
    });
};

export type StaticCampaignFormValues = z.input<ReturnType<typeof getStaticCampaignSchema>>;

export const staticCampaignDefaults: StaticCampaignFormValues = {
  variant_type: GiftCodeVariantType.NORMAL,
  code: '',
  name: '',
  description: '',
  equivalent_code: '',
  currency_type: '',
  reward_amount: '',
  usage_limit_amount: '',
  started_at: '',
  ended_at: '',
  hasAction: true,
  condition_action_type: CampaignActionType.KYC_ONE_VERIFIED,
  sponsorPhone: '',
  sponsor_user_uuid: '',
  audienceGroup: GiftAudienceGroup.ALL,
  newUserScope: '',
  existingUserScope: '',
  utm_campaign: '',
  audience_file: null,
  sendNotification: true,
  notification_type: NotificationType.GIFT_CODE,
  isActive: true,
};

// ----------------------------------------------------------------------
// Create — unique campaign (a batch of one-time codes).
//
// No code text and no audience: the codes are handed out one by one. The
// budget is still required — `code_count` alone doesn't cap what the batch can
// spend, which is what the endpoint warns about when the two disagree.

export const getUniqueCampaignSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      code_count: schemaUtils.requiredNumberInput({ min: 1, max: 100000, int: true }),
      name: schemaUtils.string(),
      description: z.string().optional().nullable(),
      currency_type: z.string().min(1, { error: t('field-required') }),
      reward_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      usage_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      started_at: schemaUtils.date(),
      ended_at: schemaUtils.date(),
      hasAction: z.boolean(),
      condition_action_type: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      sponsorPhone: z.string().optional(),
      sponsor_user_uuid: z.string().optional(),
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      refineWindow(t)(values, ctx);

      if (values.hasAction && !values.condition_action_type) required('condition_action_type');
      if (values.sendNotification && !values.notification_type) required('notification_type');
      if (values.sponsorPhone?.trim() && !values.sponsor_user_uuid) {
        ctx.addIssue({
          code: 'custom',
          path: ['sponsorPhone'],
          message: t('gift.sponsor-not-found'),
        });
      }
    });
};

export type UniqueCampaignFormValues = z.input<ReturnType<typeof getUniqueCampaignSchema>>;

export const uniqueCampaignDefaults: UniqueCampaignFormValues = {
  code_count: '',
  name: '',
  description: '',
  currency_type: '',
  reward_amount: '',
  usage_limit_amount: '',
  started_at: '',
  ended_at: '',
  hasAction: true,
  condition_action_type: CampaignActionType.KYC_ONE_VERIFIED,
  sponsorPhone: '',
  sponsor_user_uuid: '',
  sendNotification: true,
  notification_type: NotificationType.GIFT_CODE,
  isActive: true,
};

// ----------------------------------------------------------------------
// Edit — exactly the six fields PATCH accepts. Everything that defines the
// gift (code, currency, reward, audience) is frozen once codes are out, and is
// rendered disabled for context rather than registered here.

export const getCampaignEditSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      started_at: schemaUtils.date(),
      ended_at: schemaUtils.date(),
      usage_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
      /** Static campaigns only — a batch has no single code to switch off. */
      gift_code_status_type: z.union([schemaUtils.enum(GiftCodeStatusType), z.literal('')]),
    })
    .superRefine((values, ctx) => {
      refineWindow(t)(values, ctx);

      if (values.sendNotification && !values.notification_type) {
        ctx.addIssue({
          code: 'custom',
          path: ['notification_type'],
          message: t('field-required'),
        });
      }
    });
};

export type CampaignEditFormValues = z.input<ReturnType<typeof getCampaignEditSchema>>;

export const campaignEditDefaults: CampaignEditFormValues = {
  started_at: '',
  ended_at: '',
  usage_limit_amount: '',
  sendNotification: true,
  notification_type: NotificationType.GIFT_CODE,
  isActive: true,
  gift_code_status_type: '',
};

// ----------------------------------------------------------------------
// Social cap — the platform-wide per-user ceiling, entered in toman.

export const getSocialCapSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    per_user_social_cap_irr: schemaUtils.requiredNumberInput({ min: 0 }),
  });
};

export type SocialCapFormValues = z.input<ReturnType<typeof getSocialCapSchema>>;

export const socialCapDefaults: SocialCapFormValues = {
  per_user_social_cap_irr: '',
};

// ----------------------------------------------------------------------
// Append audience — more target users for a campaign that already exists.

export const getAudienceAppendSchema = (t: TranslateFn) =>
  z.object({
    // Nullable rather than required-by-type: the upload field holds `null` until
    // a file is dropped, and the refine is what turns that into the error.
    audience_file: z
      .instanceof(File)
      .nullable()
      .refine((file) => !!file, { error: t('field-required') }),
  });

export type AudienceAppendFormValues = z.input<ReturnType<typeof getAudienceAppendSchema>>;

export const audienceAppendDefaults: AudienceAppendFormValues = {
  audience_file: null,
};

// ---- PAYOUT ----------------------------------------------------------------------

export const getPayoutUsersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);
  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
  });
};

export type PayoutUsersFormValues = z.input<ReturnType<typeof getPayoutUsersSchema>>;

export const payoutUsersDefaults: PayoutUsersFormValues = {
  search: '',
};
