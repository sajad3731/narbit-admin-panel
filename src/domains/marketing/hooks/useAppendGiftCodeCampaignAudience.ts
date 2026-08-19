import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingAppendGiftCodeCampaignAudience } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseAppendGiftCodeCampaignAudienceVariables {
  campaignId: string;
  /** CSV with `user_uuid` and/or `phone_number` columns. */
  audience_file: Blob;
}

export const useAppendGiftCodeCampaignAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['appendGiftCodeCampaignAudience'],
    mutationFn: ({ campaignId, audience_file }: UseAppendGiftCodeCampaignAudienceVariables) =>
      marketingAppendGiftCodeCampaignAudience(campaignId, { audience_file }),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
