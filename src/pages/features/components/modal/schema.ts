import type { MappedUserSearchInput } from 'src/domains/kyc/mappers/update-kyc.mapper';
import type { MappedUserStatusInput } from 'src/domains/user/mappers/update-status.mapper';
import type { MappedDisableTwoFA_Input } from 'src/domains/user/mappers/disable-two-fa.mapper';

import z from 'zod';

import { KYCLevelType, UserActivationStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

// =========================== USER LEVEL ===========================//

export const levelFormSchema = z.object({
  id: z.string(),
  level: schemaUtils.enum(KYCLevelType),
  desc: z.string().min(3),
  file: schemaUtils.file().optional().nullable(),
}) satisfies z.ZodType<MappedUserSearchInput>;

export const levelDefaultValues: MappedUserSearchInput = {
  id: '',
  level: '' as any,
  desc: '',
  file: undefined,
};

// =========================== USER STATUS ===========================//

export const statusFormSchema = z.object({
  id: z.string(),
  status: schemaUtils.enum(UserActivationStatusType),
  desc: z.string().min(3),
  file: schemaUtils.file().optional().nullable(),
}) satisfies z.ZodType<MappedUserStatusInput>;

export const statusDefaultValues: MappedUserStatusInput = {
  id: '',
  status: '' as any,
  desc: '',
  file: undefined,
};

// =========================== DISABLE TWO_FA ===========================//

export const disableTwoFA_FormSchema = z.object({
  id: z.string(),
  desc: z.string().min(3),
  file: schemaUtils.file().optional().nullable(),
}) satisfies z.ZodType<MappedDisableTwoFA_Input>;

export const disableTwoFA_DefaultValues: MappedDisableTwoFA_Input = {
  id: '',
  desc: '',
  file: undefined,
};
