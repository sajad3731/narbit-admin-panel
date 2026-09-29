import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingUpdateCampaign } from '@/api/generated/api';

import {
  mapUpdateCampaignInput,
  type MappedUpdateCampaignInput,
} from '../mappers/update-campaign.mapper';
import { invalidateAfterCampaignChange } from './internal-invalidations';

interface UseUpdateCampaignVariables {
  campaignId: string;
  input: MappedUpdateCampaignInput;
}

/**
 * The only four things a running campaign may still change: when it ends, its
 * budget, its notification and whether it is active.
 */
export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateCampaign'],
    mutationFn: ({ campaignId, input }: UseUpdateCampaignVariables) =>
      marketingUpdateCampaign(campaignId, mapUpdateCampaignInput(input)),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
