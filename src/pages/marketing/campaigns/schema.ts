import dayjs from 'dayjs';
import * as z from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import { CampaignActionType } from '@/api/generated/api';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';
import { type TranslateFn } from '@/types/schema.types';

import { CampaignKind, CampaignRewardMode } from './types';

/**
 * The campaign window, checked across both fields — one date can't tell that
 * the pair is inverted, so the rule sits on the object.
 */
const refineWindow =
  (t: TranslateFn) =>
  (values: { started_at?: unknown; ended_at?: unknown }, ctx: z.RefinementCtx) => {
    const start = dayjs(values.started_at as never);
    const end = dayjs(values.ended_at as never);

    if (!start.isValid() || !end.isValid() || end.isAfter(start)) return;

    ctx.addIssue({
      code: 'custom',
      path: ['ended_at'],
      message: t('date-end-before-start'),
    });
  };

// ----------------------------------------------------------------------
// The campaign form, shared by create and edit. The audience is asked in two
// steps — group, then scope — the same way the gift-code form asks it, since
// the narrowing choice is what decides between a UTM name and a CSV of users.

export const getCampaignSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      name: schemaUtils.string(),
      description: z.string().optional().nullable(),
      campaign_type: schemaUtils.enum(CampaignKind),
      reward_mode: schemaUtils.enum(CampaignRewardMode),
      /** Invites the referrer has to gather before anything pays out. */
      invite_target_count: z.union([schemaUtils.requiredNumberInput({ min: 1 }), z.literal('')]),
      started_at: schemaUtils.date(),
      ended_at: schemaUtils.date(),
      currency_type: z.string().min(1, { error: t('field-required') }),
      referee_reward_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      referrer_reward_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      referrer_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      budget_limit_amount: schemaUtils.requiredNumberInput({ min: 0 }),
      hasAction: z.boolean(),
      condition_action_type: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      sendNotification: z.boolean(),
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

      // Only the invite-target mode has a target to reach.
      if (values.reward_mode === CampaignRewardMode.INVITE_TARGET && !values.invite_target_count) {
        required('invite_target_count');
      }
      if (values.hasAction && !values.condition_action_type) required('condition_action_type');
      if (
        values.audienceGroup === GiftAudienceGroup.NEW &&
        values.newUserScope === GiftNewUserScope.UTM_CAMPAIGN &&
        !values.utm_campaign?.trim()
      ) {
        required('utm_campaign');
      }
      if (
        values.audienceGroup === GiftAudienceGroup.EXISTING &&
        values.existingUserScope === GiftExistingUserScope.SPECIFIC &&
        !values.audience_file
      ) {
        required('audience_file');
      }
    });
};

export type CampaignFormValues = z.input<ReturnType<typeof getCampaignSchema>>;

export const campaignDefaults: CampaignFormValues = {
  name: '',
  description: '',
  campaign_type: CampaignKind.REFERRAL,
  reward_mode: CampaignRewardMode.PER_USER,
  invite_target_count: '',
  started_at: '',
  ended_at: '',
  currency_type: '',
  referee_reward_amount: '',
  referrer_reward_amount: '',
  referrer_limit_amount: '',
  budget_limit_amount: '',
  hasAction: true,
  condition_action_type: CampaignActionType.KYC_ONE_VERIFIED,
  sendNotification: true,
  isActive: true,
  audienceGroup: GiftAudienceGroup.ALL,
  newUserScope: '',
  existingUserScope: '',
  utm_campaign: '',
  audience_file: null,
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
