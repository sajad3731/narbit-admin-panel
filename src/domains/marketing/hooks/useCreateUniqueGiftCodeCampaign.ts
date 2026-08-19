import type { CreateUniqueGiftCodeCampaignRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { marketingCreateUniqueGiftCodeCampaign } from '@/api/generated/api';

import { invalidateAfterCampaignChange } from './internal-invalidations';
import { mapCreateUniqueGiftCodeCampaignInput } from '../mappers/create-gift-code-campaign.mapper';

export const useCreateUniqueGiftCodeCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createUniqueGiftCodeCampaign'],
    mutationFn: (input: CreateUniqueGiftCodeCampaignRestInputDTOV1) =>
      marketingCreateUniqueGiftCodeCampaign(mapCreateUniqueGiftCodeCampaignInput(input)),
    onSuccess: () => invalidateAfterCampaignChange(queryClient),
  });
};
