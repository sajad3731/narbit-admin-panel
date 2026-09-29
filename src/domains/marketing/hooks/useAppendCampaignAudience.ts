import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingAppendCampaignAudience } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseAppendCampaignAudienceVariables {
  campaignId: string;
  /** CSV with `user_uuid` and/or `phone_number` columns. */
  audience_file: Blob;
}

export const useAppendCampaignAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['appendCampaignAudience'],
    mutationFn: ({ campaignId, audience_file }: UseAppendCampaignAudienceVariables) =>
      marketingAppendCampaignAudience(campaignId, { audience_file }),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
