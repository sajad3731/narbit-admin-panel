import { useCallback } from 'react';

import { useTranslate } from '@/locales';

import { toast } from '@/components/snackbar';

export type CopyableValue = string | number | null | undefined;

/**
 * Copies a value to the clipboard and reports the result with a toast.
 * Empty, `null` and `undefined` values are ignored.
 */
export function useCopyToClipboard() {
  const { t: m } = useTranslate('messages');

  const copy = useCallback(
    async (value: CopyableValue): Promise<boolean> => {
      if (value === null || value === undefined || value === '') return false;

      try {
        await navigator.clipboard.writeText(String(value));
        toast.success(m('common.copy-success'));
        return true;
      } catch (err) {
        console.error('Failed to copy: ', err);
        toast.error(m('common.copy-failed'));
        return false;
      }
    },
    [m]
  );

  return { copy };
}
