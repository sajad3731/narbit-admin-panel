import { useMutation } from '@tanstack/react-query';

import { marketingPreviewManualTransferRecipients } from '@/api/generated/api';

import { mapRecipientsPreview } from '../mappers/manual-transfer.mapper';

/**
 * Resolves an uploaded CSV of `user_uuid` / `phone_number` rows to accounts.
 * Nothing is transferred and nothing is stored — it only tells the admin who
 * the file names, and which of its rows match no account.
 */
export const usePreviewManualTransferRecipients = () =>
  useMutation({
    mutationKey: ['previewManualTransferRecipients'],
    mutationFn: async (recipients_file: Blob) =>
      mapRecipientsPreview(await marketingPreviewManualTransferRecipients({ recipients_file })),
  });
