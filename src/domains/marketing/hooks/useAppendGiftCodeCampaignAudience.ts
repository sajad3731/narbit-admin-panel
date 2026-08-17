import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingAppendGiftCodeCampaignAudience } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import { mapAppendGiftCodeCampaignAudience } from '../mappers/append-gift-code-campaign-audience.mapper';

interface UseAppendGiftCodeCampaignAudienceVariables {
  campaignId: string;
  /** CSV with `user_uuid` and/or `phone_number` columns. */
  audienceFile: Blob;
}

export const useAppendGiftCodeCampaignAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['appendGiftCodeCampaignAudience'],
    mutationFn: ({ campaignId, audienceFile }: UseAppendGiftCodeCampaignAudienceVariables) =>
      marketingAppendGiftCodeCampaignAudience(campaignId, { audience_file: audienceFile }).then(
        mapAppendGiftCodeCampaignAudience
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
