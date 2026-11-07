import dayjs from 'dayjs';
import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import { CampaignActionType, CampaignType, NotificationType } from '@/api/generated/api';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';
import { type TranslateFn } from '@/types/schema.types';

import { CampaignRewardMode } from './types';

/**
 * The campaign window, checked across both fields — an inverted window is a 422
 * from the endpoint, which surfaces as an unattributed toast rather than an
 * error on the date that is wrong.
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
// Filters — the list toolbar. The endpoint's only text filter is an ILIKE on
// the name, so the field carries the API's own param name and
// `useTableSearchParams` hands it straight over.

export const getCampaignsFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    name: optionalField(schemaUtils.string()).nullable(),
  });
};

export type CampaignsFiltersValues = z.infer<ReturnType<typeof getCampaignsFiltersSchema>>;

export const campaignsFiltersDefaults: CampaignsFiltersValues = {
  name: '',
};

// ----------------------------------------------------------------------
// Create — a referral campaign.
//
// The field names are the endpoint's own, except for the four the design asks
// in two steps: `rewardMode` folds into `target_number`, and the audience
// group/scope pair folds into `audience_type`, deciding on the way whether a
// UTM name or a CSV of users has to come with it.

export const getCampaignSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      name: schemaUtils.string(),
      // Required by the endpoint (`minLength: 1`), unlike the gift-code one.
      description: schemaUtils.string(),
      campaign_type: schemaUtils.enum(CampaignType),
      rewardMode: schemaUtils.enum(CampaignRewardMode),
      /** Invites the referrer has to gather before anything pays out. */
      target_number: z.union([
        schemaUtils.requiredNumberInput({ min: 1, int: true }),
        z.literal(''),
      ]),
      started_at: schemaUtils.date(),
      ended_at: schemaUtils.date(),
      currency_type: z.string().min(1, { error: t('field-required') }),
      referee_reward: schemaUtils.requiredNumberInput({ min: 0 }),
      referrer_reward: schemaUtils.requiredNumberInput({ min: 0 }),
      /** Per-referrer ceiling — how much one referrer may take home in total. */
      max_reward_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      /** The campaign budget: everything it may pay out, across all referrers. */
      usage_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      hasAction: z.boolean(),
      condition_action_type: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      sendNotification: z.boolean(),
      notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
      audienceGroup: schemaUtils.enum(GiftAudienceGroup),
      newUserScope: z.union([schemaUtils.enum(GiftNewUserScope), z.literal('')]),
      existingUserScope: z.union([schemaUtils.enum(GiftExistingUserScope), z.literal('')]),
      utm_campaign: z.string().optional(),
      audience_file: schemaUtils.file(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      refineWindow(t)(values, ctx);

      // Only the threshold mode has a target to reach; per-referral sends 0.
      if (values.rewardMode === CampaignRewardMode.INVITE_TARGET && !values.target_number) {
        required('target_number');
      }
      // A referral campaign has to name the action that qualifies a referee —
      // the endpoint rejects a null one, so the toggle is locked on in the form.
      if (!values.condition_action_type) required('condition_action_type');
      if (values.sendNotification && !values.notification_type) required('notification_type');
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
    });
};

export type CampaignFormValues = z.input<ReturnType<typeof getCampaignSchema>>;

export const campaignDefaults: CampaignFormValues = {
  name: '',
  description: '',
  campaign_type: CampaignType.REFERRAL,
  rewardMode: CampaignRewardMode.PER_USER,
  target_number: '',
  started_at: '',
  ended_at: '',
  currency_type: '',
  referee_reward: '',
  referrer_reward: '',
  max_reward_amount: '',
  usage_limit_amount: '',
  hasAction: true,
  condition_action_type: CampaignActionType.KYC_ONE_VERIFIED,
  sendNotification: true,
  notification_type: NotificationType.CAMPAIGN_REWARD_RECEIVED,
  isActive: true,
  audienceGroup: GiftAudienceGroup.ALL,
  newUserScope: '',
  existingUserScope: '',
  utm_campaign: '',
  audience_file: null,
};

// ----------------------------------------------------------------------
// Edit — what a campaign may still change. Everything else the dialog shows is
// read-only, because the endpoint takes nothing else. The qualifying action is
// only editable before `started_at`; past that it is rendered frozen and never
// sent, so the field is checked only while it is on screen.

export const getCampaignEditSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    ended_at: schemaUtils.date(),
    usage_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
    hasAction: z.boolean(),
    condition_action_type: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
    sendNotification: z.boolean(),
    notification_type: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
    isActive: z.boolean(),
  });
};

export type CampaignEditFormValues = z.input<ReturnType<typeof getCampaignEditSchema>>;

export const campaignEditDefaults: CampaignEditFormValues = {
  ended_at: '',
  usage_limit_amount: '',
  hasAction: true,
  condition_action_type: '',
  sendNotification: true,
  notification_type: NotificationType.CAMPAIGN_REWARD_RECEIVED,
  isActive: true,
};

// ----------------------------------------------------------------------
// Appending users to an existing campaign — the CSV on its own.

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

// ---- USER LIST ----------------------------------------------------------------------
export const getUserListSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);
  return z.object({
    search: optionalField(schemaUtils.string()).nullable(),
  });
};

export type UsersListFormValues = z.input<ReturnType<typeof getUserListSchema>>;

export const usersListDefaults: UsersListFormValues = {
  search: '',
};
