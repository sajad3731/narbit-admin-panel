import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { FC } from 'react';

import { TextField } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

/** The pair a dialog acts on — shown, not editable: it is the row the dialog was opened from. */
export const LockedPairFields: FC<{ row: MappedInventoryDashboardRow }> = ({ row }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <TextField label={t('inventory.provider')} value={row.provider_name} disabled fullWidth />
      <TextField label={t('currency')} value={row.currency_type} disabled fullWidth />
    </>
  );
};
