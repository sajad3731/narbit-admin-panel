import type { BodyAdminCreateAppConfig } from '@/api/generated/api';

// ------------------------------------------------------

export interface MappedCreateAppConfigsInput extends BodyAdminCreateAppConfig {}

export const mapCreateAppConfigsInput = (
  input: MappedCreateAppConfigsInput
): BodyAdminCreateAppConfig => input;
