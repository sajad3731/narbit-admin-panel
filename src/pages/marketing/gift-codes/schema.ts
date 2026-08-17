import * as z from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

import type { CampaignStatusType, GiftCodeType } from '@/api/generated/api';
// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import {
  CampaignActionType,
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

// ----------------------------------------------------------------------
// Filters — the list toolbar above both tabs. The tab itself supplies the
// `giftCodeTypes` filter, so it isn't part of the form.

export interface GiftCodesFiltersValues {
  search: string;
  status: CampaignStatusType | '';
  variantType: GiftCodeVariantType | '';
}

export const giftCodesFiltersDefaults: GiftCodesFiltersValues = {
  search: '',
  status: '',
  variantType: '',
};

/** What both tabs pass to `useSearchGiftCodeCampaigns`, given a tab and its filters. */
export const toCampaignSearchFilters = (
  giftCodeType: GiftCodeType,
  filters: GiftCodesFiltersValues
) => ({
  giftCodeTypes: [giftCodeType],
  search: filters.search || null,
  statusTypes: filters.status ? [filters.status] : null,
  variantTypes: filters.variantType ? [filters.variantType] : null,
});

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
      variantType: schemaUtils.enum(GiftCodeVariantType),
      code: z.string().min(1, { error: t('field-required') }),
      equivalentCode: z.string().optional(),
      currencyType: z.string().min(1, { error: t('field-required') }),
      rewardAmount: schemaUtils.numberInput({ min: 0 }),
      usageLimitAmount: schemaUtils.numberInput({ min: 0 }),
      startAt: schemaUtils.date(),
      endAt: schemaUtils.date(),
      hasAction: z.boolean(),
      conditionActionType: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      /** Typed by the admin; `sponsorUserId` is what the lookup resolves it to. */
      sponsorPhone: z.string().optional(),
      sponsorUserId: z.string().optional(),
      audienceGroup: schemaUtils.enum(GiftAudienceGroup),
      newUserScope: z.union([schemaUtils.enum(GiftNewUserScope), z.literal('')]),
      existingUserScope: z.union([schemaUtils.enum(GiftExistingUserScope), z.literal('')]),
      utmCampaign: z.string().optional(),
      audienceFile: schemaUtils.file(),
      sendNotification: z.boolean(),
      notificationType: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      if (values.variantType === GiftCodeVariantType.SOCIAL && !values.equivalentCode?.trim()) {
        required('equivalentCode');
      }
      // Only a SOCIAL campaign may pay out with no strings attached.
      if (values.variantType !== GiftCodeVariantType.SOCIAL && !values.conditionActionType) {
        ctx.addIssue({
          code: 'custom',
          path: ['hasAction'],
          message: t('gift.action-required-for-normal'),
        });
      }
      if (values.hasAction && !values.conditionActionType) required('conditionActionType');
      if (values.sponsorPhone?.trim() && !values.sponsorUserId) {
        ctx.addIssue({
          code: 'custom',
          path: ['sponsorPhone'],
          message: t('gift.sponsor-not-found'),
        });
      }
      if (values.audienceGroup === GiftAudienceGroup.NEW) {
        if (!values.newUserScope) required('newUserScope');
        if (values.newUserScope === GiftNewUserScope.UTM_CAMPAIGN && !values.utmCampaign?.trim()) {
          required('utmCampaign');
        }
      }
      if (values.audienceGroup === GiftAudienceGroup.EXISTING) {
        if (!values.existingUserScope) required('existingUserScope');
        if (values.existingUserScope === GiftExistingUserScope.SPECIFIC && !values.audienceFile) {
          required('audienceFile');
        }
      }
      if (values.sendNotification && !values.notificationType) required('notificationType');
    });
};

export type StaticCampaignFormValues = z.input<ReturnType<typeof getStaticCampaignSchema>>;

export const staticCampaignDefaults: StaticCampaignFormValues = {
  variantType: GiftCodeVariantType.NORMAL,
  code: '',
  equivalentCode: '',
  currencyType: '',
  rewardAmount: '',
  usageLimitAmount: '',
  startAt: '',
  endAt: '',
  hasAction: true,
  conditionActionType: CampaignActionType.KYC_ONE_VERIFIED,
  sponsorPhone: '',
  sponsorUserId: '',
  audienceGroup: GiftAudienceGroup.ALL,
  newUserScope: '',
  existingUserScope: '',
  utmCampaign: '',
  audienceFile: null,
  sendNotification: true,
  notificationType: NotificationType.GIFT_CODE,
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
      codeCount: schemaUtils.numberInput({ min: 1, max: 100000, int: true }),
      currencyType: z.string().min(1, { error: t('field-required') }),
      rewardAmount: schemaUtils.numberInput({ min: 0 }),
      usageLimitAmount: schemaUtils.numberInput({ min: 0 }),
      startAt: schemaUtils.date(),
      endAt: schemaUtils.date(),
      hasAction: z.boolean(),
      conditionActionType: z.union([schemaUtils.enum(CampaignActionType), z.literal('')]),
      sponsorPhone: z.string().optional(),
      sponsorUserId: z.string().optional(),
      sendNotification: z.boolean(),
      notificationType: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      if (values.hasAction && !values.conditionActionType) required('conditionActionType');
      if (values.sendNotification && !values.notificationType) required('notificationType');
      if (values.sponsorPhone?.trim() && !values.sponsorUserId) {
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
  codeCount: '',
  currencyType: '',
  rewardAmount: '',
  usageLimitAmount: '',
  startAt: '',
  endAt: '',
  hasAction: true,
  conditionActionType: CampaignActionType.KYC_ONE_VERIFIED,
  sponsorPhone: '',
  sponsorUserId: '',
  sendNotification: true,
  notificationType: NotificationType.GIFT_CODE,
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
      startAt: schemaUtils.date(),
      endAt: schemaUtils.date(),
      usageLimitAmount: schemaUtils.numberInput({ min: 0 }),
      sendNotification: z.boolean(),
      notificationType: z.union([schemaUtils.enum(NotificationType), z.literal('')]),
      isActive: z.boolean(),
      /** Static campaigns only — a batch has no single code to switch off. */
      giftCodeStatus: z.union([schemaUtils.enum(GiftCodeStatusType), z.literal('')]),
    })
    .superRefine((values, ctx) => {
      if (values.sendNotification && !values.notificationType) {
        ctx.addIssue({
          code: 'custom',
          path: ['notificationType'],
          message: t('field-required'),
        });
      }
    });
};

export type CampaignEditFormValues = z.input<ReturnType<typeof getCampaignEditSchema>>;

export const campaignEditDefaults: CampaignEditFormValues = {
  startAt: '',
  endAt: '',
  usageLimitAmount: '',
  sendNotification: true,
  notificationType: NotificationType.GIFT_CODE,
  isActive: true,
  giftCodeStatus: '',
};

// ----------------------------------------------------------------------
// Social cap — the platform-wide per-user ceiling, entered in toman.

export const getSocialCapSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    perUserSocialCapToman: schemaUtils.numberInput({ min: 0 }),
  });
};

export type SocialCapFormValues = z.input<ReturnType<typeof getSocialCapSchema>>;

export const socialCapDefaults: SocialCapFormValues = {
  perUserSocialCapToman: '',
};

// ----------------------------------------------------------------------
// Append audience — more target users for a campaign that already exists.

export const getAudienceAppendSchema = (t: TranslateFn) =>
  z.object({
    // Nullable rather than required-by-type: the upload field holds `null` until
    // a file is dropped, and the refine is what turns that into the error.
    audienceFile: z
      .instanceof(File)
      .nullable()
      .refine((file) => !!file, { error: t('field-required') }),
  });

export type AudienceAppendFormValues = z.input<ReturnType<typeof getAudienceAppendSchema>>;

export const audienceAppendDefaults: AudienceAppendFormValues = {
  audienceFile: null,
};
