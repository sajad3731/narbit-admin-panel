import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { FC } from 'react';

import { MoreVertical } from 'lucide-react';
import { useState } from 'react';

import { IconButton, Menu, MenuItem } from '@mui/material';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

interface DashboardRowActionsProps {
  row: MappedInventoryDashboardRow;
  onTopup: () => void;
  onWithdrawal: () => void;
  onCorrection: () => void;
}

export const DashboardRowActions: FC<DashboardRowActionsProps> = ({
  row,
  onTopup,
  onWithdrawal,
  onCorrection,
}) => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const open = Boolean(anchorEl);
  const close = () => setAnchorEl(null);

  const goToMovements = () => {
    close();
    push(
      `${paths.financial.inventory.movements}?providerName=${encodeURIComponent(row.providerName)}&currencyType=${encodeURIComponent(row.currencyType)}`
    );
  };

  const goToEditConfig = () => {
    close();
    push(paths.financial.inventory.configs.edit.replace(':uuid', row.configId));
  };

  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <MoreVertical size={16} />
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={close}>
        <Can perm={PERM.recordTopupApiV1AdminOtcProviderInventoryMovementsTopupPost}>
          <MenuItem
            onClick={() => {
              close();
              onTopup();
            }}
          >
            {t('inventory.topup')}
          </MenuItem>
        </Can>
        <Can perm={PERM.recordWithdrawalApiV1AdminOtcProviderInventoryMovementsWithdrawalPost}>
          <MenuItem
            onClick={() => {
              close();
              onWithdrawal();
            }}
          >
            {t('inventory.withdrawal')}
          </MenuItem>
        </Can>
        <Can perm={PERM.recordCorrectionApiV1AdminOtcProviderInventoryMovementsCorrectionPost}>
          <MenuItem
            onClick={() => {
              close();
              onCorrection();
            }}
          >
            {t('inventory.correction')}
          </MenuItem>
        </Can>
        <MenuItem onClick={goToMovements}>{t('inventory.view-movements')}</MenuItem>
        <Can
          perm={
            PERM.updateOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsOtcProviderInventoryConfigUuidPut
          }
        >
          <MenuItem onClick={goToEditConfig}>{t('inventory.edit-config')}</MenuItem>
        </Can>
      </Menu>
    </>
  );
};
