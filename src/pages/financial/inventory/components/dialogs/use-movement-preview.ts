import type { InventoryRebalancePreviewVariant } from '@/domains/inventory/hooks/useInventoryRebalancePreview';
import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';

import { useDebounce } from 'minimal-shared/hooks';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { useInventoryRebalancePreview } from '@/domains/inventory/hooks/useInventoryRebalancePreview';

import { isPositiveDecimal } from '../../utils';

/**
 * The server's preview of a topup/withdrawal about to be recorded — the balance
 * it leaves and its P&L against what users traded at. Informational only: it
 * waits for a usable amount and price, and a role without the preview
 * permission simply goes without it.
 */
export const useMovementPreview = (
  row: MappedInventoryDashboardRow | null,
  variant: InventoryRebalancePreviewVariant | null,
  amount: unknown,
  unitPrice: unknown
) => {
  const { can } = useRoles();

  const canPreview =
    !!variant && can(variant === 'topup' ? PERM.otcPreviewTopup : PERM.otcPreviewWithdrawal);

  const volume = useDebounce(String(amount ?? ''), 400);
  const price = useDebounce(String(unitPrice ?? ''), 400);

  const params =
    canPreview && row && isPositiveDecimal(volume) && isPositiveDecimal(price)
      ? {
          provider_name: row.provider_name,
          currency_type: row.currency_type,
          volume,
          unit_price: price,
        }
      : null;

  const { data } = useInventoryRebalancePreview(variant ?? 'topup', params);

  return params ? data : undefined;
};
