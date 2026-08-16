import type { BodyAdminUpdateAppConfig } from '@/api/generated/api';

// ================================================================= //

export interface MappedUpdateAppConfigsInput extends BodyAdminUpdateAppConfig {
  id: string;
}

export const mapUpdateAppConfigsInput = (
  input: MappedUpdateAppConfigsInput
): BodyAdminUpdateAppConfig & { id: string } => ({ ...input, id: input.id });
