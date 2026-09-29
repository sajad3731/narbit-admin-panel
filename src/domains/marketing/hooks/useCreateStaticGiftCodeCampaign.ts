import type { BodyMarketingCreateStaticGiftCodeCampaign } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingCreateStaticGiftCodeCampaign } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import { mapCreateStaticGiftCodeCampaignInput } from '../mappers/create-gift-code-campaign.mapper';

export const useCreateStaticGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createStaticGiftCodeCampaign'],
    mutationFn: (input: BodyMarketingCreateStaticGiftCodeCampaign) =>
      marketingCreateStaticGiftCodeCampaign(mapCreateStaticGiftCodeCampaignInput(input)),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
