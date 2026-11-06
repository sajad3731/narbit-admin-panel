// ----------------------------------------------------------------------
// Client-side mirror of `POST /announcements/images` limits. Only for fast
// feedback: the server re-checks the type by file signature, not by name.

export const ANNOUNCEMENT_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif'] as const;

/** For `<input accept>`. */
export const ANNOUNCEMENT_IMAGE_ACCEPT = ANNOUNCEMENT_IMAGE_TYPES.join(',');

export const ANNOUNCEMENT_IMAGE_MAX_MB = 5;
export const ANNOUNCEMENT_IMAGE_MAX_BYTES = ANNOUNCEMENT_IMAGE_MAX_MB * 1024 * 1024;

export const ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH = 255;

export type AnnouncementImageIssue = 'type' | 'size';

export const checkAnnouncementImage = (
  file: Pick<File, 'type' | 'size'>
): AnnouncementImageIssue | null => {
  if (!(ANNOUNCEMENT_IMAGE_TYPES as readonly string[]).includes(file.type)) return 'type';
  if (file.size > ANNOUNCEMENT_IMAGE_MAX_BYTES) return 'size';
  return null;
};
