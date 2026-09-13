import type {
  OtcPreviewTopupParams,
  PreviewInventoryRebalanceOutputDTOV1,
} from '@/api/generated/api';

import { useOtcPreviewTopup, useOtcPreviewWithdrawal } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapPreviewInventoryRebalance,
  mapPreviewInventoryRebalanceInput,
} from '../mappers/preview-inventory-rebalance.mapper';

export type InventoryRebalancePreviewVariant = 'topup' | 'withdrawal';

/**
 * Live preview of a topup/withdrawal — nothing is recorded. `params` are in
 * display units; `null` keeps the preview idle (incomplete form, or a role
 * without the preview permission).
 */
export const useInventoryRebalancePreview = (
  variant: InventoryRebalancePreviewVariant,
  params: OtcPreviewTopupParams | null
) => {
  const { data: currencies } = useCurrencies();

  // The idle query never runs, so its empty params are never sent.
  const apiParams = params
    ? mapPreviewInventoryRebalanceInput(params)
    : ({} as OtcPreviewTopupParams);
  const select = (data: PreviewInventoryRebalanceOutputDTOV1) =>
    mapPreviewInventoryRebalance(
      data,
      params?.currency_type,
      params ? currencies?.metaByCode?.[params.currency_type] : null
    );

  const topup = useOtcPreviewTopup(apiParams, {
    query: {
      queryKey: ['inventory-rebalance-preview', 'topup', params],
      enabled: !!params && variant === 'topup',
      select,
    },
  });
  const withdrawal = useOtcPreviewWithdrawal(apiParams, {
    query: {
      queryKey: ['inventory-rebalance-preview', 'withdrawal', params],
      enabled: !!params && variant === 'withdrawal',
      select,
    },
  });

  return variant === 'topup' ? topup : withdrawal;
};
