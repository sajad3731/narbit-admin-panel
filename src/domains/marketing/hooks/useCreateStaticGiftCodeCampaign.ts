import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingCreateStaticGiftCodeCampaign } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import {
  mapCreateStaticGiftCodeCampaign,
  mapCreateStaticGiftCodeCampaignInput,
  type MappedCreateStaticGiftCodeCampaignInput,
} from '../mappers/create-gift-code-campaign.mapper';

export const useCreateStaticGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createStaticGiftCodeCampaign'],
    mutationFn: (input: MappedCreateStaticGiftCodeCampaignInput) =>
      marketingCreateStaticGiftCodeCampaign(mapCreateStaticGiftCodeCampaignInput(input)).then(
        mapCreateStaticGiftCodeCampaign
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
