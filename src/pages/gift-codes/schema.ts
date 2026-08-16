import * as z from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

import type { GiftCodeStatus } from '@/types/gift-code.types';
import {
  GiftActionType,
  GiftAudienceType,
  GiftCodeType,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';
import { type TranslateFn } from '@/types/schema.types';

// ----------------------------------------------------------------------
// Filters — the list toolbar above both tabs.

export interface GiftCodesFiltersValues {
  search: string;
  status: GiftCodeStatus | '';
  codeType: GiftCodeType | '';
}

export const giftCodesFiltersDefaults: GiftCodesFiltersValues = {
  search: '',
  status: '',
  codeType: '',
};

// ----------------------------------------------------------------------
// Create — fixed code.
//
// The audience is a two-step choice: `audience` picks the group, `newUserScope`
// / `existingUserScope` narrows it, and the narrowing choice decides whether a
// UTM campaign name or an uploaded user list is required. All three are
// enforced in `superRefine` so an untouched, hidden field never blocks submit.

export const getGiftFixedCodeSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      codeType: schemaUtils.enum(GiftCodeType),
      code: z.string().min(1, { error: t('field-required') }),
      equivalentCode: z.string().optional(),
      currencyType: z.string().min(1, { error: t('field-required') }),
      giftAmount: schemaUtils.numberInput({ min: 0 }),
      cap: schemaUtils.numberInput({ min: 0 }),
      startAt: schemaUtils.date(),
      endAt: schemaUtils.date(),
      hasAction: z.boolean(),
      action: z.union([schemaUtils.enum(GiftActionType), z.literal('')]),
      // TODO(api): required in the design, but its options come from the
      // gift-code endpoints — kept optional so the form isn't unsubmittable
      // while the select has nothing to pick from.
      sourceAccount: z.string().optional(),
      audience: schemaUtils.enum(GiftAudienceType),
      newUserScope: z.union([schemaUtils.enum(GiftNewUserScope), z.literal('')]),
      existingUserScope: z.union([schemaUtils.enum(GiftExistingUserScope), z.literal('')]),
      utmCampaign: z.string().optional(),
      usersFile: schemaUtils.file(),
      sendNotification: z.boolean(),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const required = (path: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message: t('field-required') });

      if (values.codeType === GiftCodeType.SOCIAL && !values.equivalentCode?.trim()) {
        required('equivalentCode');
      }
      if (values.hasAction && !values.action) {
        required('action');
      }
      if (values.audience === GiftAudienceType.NEW) {
        if (!values.newUserScope) required('newUserScope');
        if (values.newUserScope === GiftNewUserScope.UTM_CAMPAIGN && !values.utmCampaign?.trim()) {
          required('utmCampaign');
        }
      }
      if (values.audience === GiftAudienceType.EXISTING) {
        if (!values.existingUserScope) required('existingUserScope');
        if (values.existingUserScope === GiftExistingUserScope.SPECIFIC && !values.usersFile) {
          required('usersFile');
        }
      }
    });
};

export type GiftFixedCodeFormValues = z.input<ReturnType<typeof getGiftFixedCodeSchema>>;

export const giftFixedCodeDefaults: GiftFixedCodeFormValues = {
  codeType: GiftCodeType.DEFAULT,
  code: '',
  equivalentCode: '',
  currencyType: '',
  giftAmount: '',
  cap: '',
  startAt: '',
  endAt: '',
  hasAction: false,
  action: '',
  sourceAccount: '',
  audience: GiftAudienceType.ALL,
  newUserScope: '',
  existingUserScope: '',
  utmCampaign: '',
  usersFile: null,
  sendNotification: true,
  isActive: true,
};

// ----------------------------------------------------------------------
// Create — unique codes. A batch has no code text, no cap and no audience:
// the generated codes are handed out one by one.

export const getGiftUniqueCodeSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      codesCount: schemaUtils.numberInput({ min: 1, int: true }),
      currencyType: z.string().min(1, { error: t('field-required') }),
      giftAmount: schemaUtils.numberInput({ min: 0 }),
      startAt: schemaUtils.date(),
      endAt: schemaUtils.date(),
      hasAction: z.boolean(),
      action: z.union([schemaUtils.enum(GiftActionType), z.literal('')]),
      // TODO(api): required in the design, but its options come from the
      // gift-code endpoints — kept optional so the form isn't unsubmittable
      // while the select has nothing to pick from.
      sourceAccount: z.string().optional(),
      sendNotification: z.boolean(),
      isActive: z.boolean(),
    })
    .superRefine((values, ctx) => {
      if (values.hasAction && !values.action) {
        ctx.addIssue({ code: 'custom', path: ['action'], message: t('field-required') });
      }
    });
};

export type GiftUniqueCodeFormValues = z.input<ReturnType<typeof getGiftUniqueCodeSchema>>;

export const giftUniqueCodeDefaults: GiftUniqueCodeFormValues = {
  codesCount: '',
  currencyType: '',
  giftAmount: '',
  startAt: '',
  endAt: '',
  hasAction: false,
  action: '',
  sourceAccount: '',
  sendNotification: true,
  isActive: true,
};

// ----------------------------------------------------------------------
// Edit — everything that defines the gift itself is frozen once the code is
// out in the wild, so only the window, the announcement and the status are
// editable. The read-only fields still render (disabled) for context.

export const getGiftCodeEditSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    startAt: schemaUtils.date(),
    endAt: schemaUtils.date(),
    notificationType: z.string().optional(),
    isActive: z.boolean(),
  });
};

export type GiftCodeEditFormValues = z.input<ReturnType<typeof getGiftCodeEditSchema>>;

export const giftCodeEditDefaults: GiftCodeEditFormValues = {
  startAt: '',
  endAt: '',
  notificationType: '',
  isActive: true,
};

// ----------------------------------------------------------------------
// Social cap — the platform-wide Toman ceiling for social gift codes.

export const getSocialCapSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    cap: schemaUtils.numberInput({ min: 0 }),
  });
};

export type SocialCapFormValues = z.input<ReturnType<typeof getSocialCapSchema>>;

export const socialCapDefaults: SocialCapFormValues = {
  cap: '',
};

// ----------------------------------------------------------------------
// Add users — attaches an Excel/CSV list of target users to an existing code.

export const getGiftUsersUploadSchema = (t: TranslateFn) =>
  z.object({
    // Nullable rather than required-by-type: the upload field holds `null` until
    // a file is dropped, and the refine is what turns that into the error.
    usersFile: z
      .instanceof(File)
      .nullable()
      .refine((file) => !!file, { error: t('field-required') }),
  });

export type GiftUsersUploadFormValues = z.input<ReturnType<typeof getGiftUsersUploadSchema>>;

export const giftUsersUploadDefaults: GiftUsersUploadFormValues = {
  usersFile: null,
};
