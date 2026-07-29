import type { BodyContentUploadContentFile } from '@/api/generated/api';

// ================================================================= //

export interface MappedUploadContentFileInput {
  file: File;
  altText?: string | null;
}

export const mapUploadContentFileInput = (
  input: MappedUploadContentFileInput
): BodyContentUploadContentFile => ({
  file: input.file,
  alt_text: input.altText ?? undefined,
});
