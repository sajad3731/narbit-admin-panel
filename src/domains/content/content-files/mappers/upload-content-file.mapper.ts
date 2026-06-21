import type { BodyUploadContentFileApiV1AdminContentFilesPost } from '@/api/generated/api';

// ================================================================= //

export interface MappedUploadContentFileInput {
  file: File;
  altText?: string | null;
}

export const mapUploadContentFileInput = (
  input: MappedUploadContentFileInput
): BodyUploadContentFileApiV1AdminContentFilesPost => ({
  file: input.file,
  alt_text: input.altText ?? undefined,
});
