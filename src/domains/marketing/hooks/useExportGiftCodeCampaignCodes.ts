import { useMutation } from '@tanstack/react-query';

import { marketingExportGiftCodeCampaignCodes } from '@/api/generated/api';

/**
 * The codes sheet is pulled on demand (a download button), not kept in cache —
 * hence a mutation rather than a query. The endpoint returns the file payload
 * as-is; turning it into a download is the caller's job.
 */
export const useExportGiftCodeCampaignCodes = () =>
  useMutation({
    mutationKey: ['exportGiftCodeCampaignCodes'],
    mutationFn: (campaignId: string) => marketingExportGiftCodeCampaignCodes(campaignId),
  });
