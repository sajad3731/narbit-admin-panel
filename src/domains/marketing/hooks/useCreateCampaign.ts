import type { BodyMarketingCreateCampaign } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingCreateCampaign } from '@/api/generated/api';

import { mapCreateCampaignInput } from '../mappers/create-campaign.mapper';
import { invalidateAfterCampaignChange } from './internal-invalidations';

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createCampaign'],
    mutationFn: (input: BodyMarketingCreateCampaign) =>
      marketingCreateCampaign(mapCreateCampaignInput(input)),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
