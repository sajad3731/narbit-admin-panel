export const CONTENT_FILE_MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const CONTENT_FILE_ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
] as const;

export type ContentFileMimeType = (typeof CONTENT_FILE_ALLOWED_MIME_TYPES)[number];

export const CONTENT_FILE_ACCEPT: Record<string, string[]> = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
};
