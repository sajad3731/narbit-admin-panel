import type { UpdateContentFileRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateContentFileInput {
  id: string;
  altText?: string | null;
}

export const mapUpdateContentFileInput = (
  input: MappedUpdateContentFileInput
): UpdateContentFileRestInputDTOV1 & { id: string } => ({
  id: input.id,
  alt_text: input.altText ?? null,
});
