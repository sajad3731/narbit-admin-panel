import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingCreateUniqueGiftCodeCampaign } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import {
  mapCreateUniqueGiftCodeCampaign,
  mapCreateUniqueGiftCodeCampaignInput,
  type MappedCreateUniqueGiftCodeCampaignInput,
} from '../mappers/create-gift-code-campaign.mapper';

export const useCreateUniqueGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createUniqueGiftCodeCampaign'],
    mutationFn: (input: MappedCreateUniqueGiftCodeCampaignInput) =>
      marketingCreateUniqueGiftCodeCampaign(mapCreateUniqueGiftCodeCampaignInput(input)).then(
        mapCreateUniqueGiftCodeCampaign
      ),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
