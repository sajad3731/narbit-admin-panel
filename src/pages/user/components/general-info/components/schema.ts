import type { MappedDisableTwoFA_Input } from '@/domains/user/mappers/disable-two-fa.mapper';
import type { MappedUserStatusInput } from '@/domains/user/mappers/update-status.mapper';
import type { MappedUserSearchInput } from '@/domains/verification/kyc/mappers/update-kyc.mapper';
import type { TranslateFn } from '@/types/schema.types';

import z from 'zod';

import { KYCLevelType, UserActivationStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

// =========================== USER LEVEL ===========================//

export const getLevelFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    id: z.string(),
    level: schemaUtils.enum(KYCLevelType),
    desc: z.string().min(3, t('min-3-chars')),
    file: schemaUtils.file().optional().nullable(),
  }) satisfies z.ZodType<MappedUserSearchInput>;
};

export const levelDefaultValues: MappedUserSearchInput = {
  id: '',
  level: '' as any,
  desc: '',
  file: undefined,
};

// =========================== USER STATUS ===========================//

export const getStatusFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    id: z.string(),
    status: schemaUtils.enum(UserActivationStatusType),
    desc: z.string().min(3, t('min-3-chars')),
    file: schemaUtils.file().optional().nullable(),
  }) satisfies z.ZodType<MappedUserStatusInput>;
};

export const statusDefaultValues: MappedUserStatusInput = {
  id: '',
  status: '' as any,
  desc: '',
  file: undefined,
};

// =========================== DISABLE TWO_FA ===========================//

export const getDisableTwoFAFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    id: z.string(),
    desc: z.string().min(3, t('min-3-chars')),
    file: schemaUtils.file().optional().nullable(),
  }) satisfies z.ZodType<MappedDisableTwoFA_Input>;
};

export const disableTwoFA_DefaultValues: MappedDisableTwoFA_Input = {
  id: '',
  desc: '',
  file: undefined,
};
