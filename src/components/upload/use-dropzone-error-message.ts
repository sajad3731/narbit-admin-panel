import type { Accept, FileError, DropzoneOptions } from 'react-dropzone';

import { useCallback } from 'react';
import { ErrorCode } from 'react-dropzone';

import { fData } from '@/utils/number';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

type AcceptOption = DropzoneOptions['accept'];

export type DropzoneErrorMessageOptions = Pick<
  DropzoneOptions,
  'accept' | 'maxSize' | 'minSize' | 'maxFiles'
>;

/**
 * Flattens the `accept` option into a readable list for the `file-invalid-type` message.
 * Prefers the extensions (`.png, .jpg`) and falls back to the MIME keys (`image/*`) when
 * no extension is configured, which mirrors what the browser file dialog offers.
 */
function formatAcceptLabel(accept: AcceptOption): string {
  if (!accept) return '';

  const groups: Accept[] = Array.isArray(accept) ? accept.map((group) => group.accept) : [accept];

  const mimeTypes: string[] = [];
  const extensions: string[] = [];

  groups.forEach((group) => {
    Object.entries(group).forEach(([mimeType, groupExtensions]) => {
      mimeTypes.push(mimeType);
      extensions.push(
        ...(typeof groupExtensions === 'string' ? [groupExtensions] : groupExtensions)
      );
    });
  });

  const list = extensions.length > 0 ? extensions : mimeTypes;

  return [...new Set(list)].join(', ');
}

// ----------------------------------------------------------------------

/**
 * Builds the `getErrorMessage` handler for `useDropzone`, so rejection errors are rendered in
 * the active language instead of the library's hardcoded English strings. Codes coming from a
 * custom `validator` are passed through untouched — translating those is the caller's job.
 */
export function useDropzoneErrorMessage({
  accept,
  maxSize,
  minSize,
  maxFiles,
}: DropzoneErrorMessageOptions) {
  const { t } = useTranslate('messages');

  const acceptLabel = formatAcceptLabel(accept);

  return useCallback(
    (error: FileError) => {
      switch (error.code) {
        case ErrorCode.FileInvalidType:
          return acceptLabel
            ? t('upload.errors.file-invalid-type', { accept: acceptLabel })
            : t('upload.errors.file-invalid-type-generic');

        case ErrorCode.FileTooLarge:
          return maxSize && Number.isFinite(maxSize)
            ? t('upload.errors.file-too-large', { size: fData(maxSize) })
            : t('upload.errors.file-too-large-generic');

        case ErrorCode.FileTooSmall:
          return minSize
            ? t('upload.errors.file-too-small', { size: fData(minSize) })
            : t('upload.errors.file-too-small-generic');

        case ErrorCode.TooManyFiles:
          return maxFiles
            ? t('upload.errors.too-many-files', { max: maxFiles })
            : t('upload.errors.too-many-files-generic');

        default:
          return error.message;
      }
    },
    [t, acceptLabel, maxSize, minSize, maxFiles]
  );
}
