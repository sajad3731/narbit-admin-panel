import type { FC } from 'react';
import type { MappedInventoryDashboardRow } from 'src/domains/inventory/mappers/inventory-dashboard.mapper';

import { MoreVertical } from 'lucide-react';
import { useState } from 'react';

import { IconButton, Menu, MenuItem } from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

interface DashboardRowActionsProps {
  row: MappedInventoryDashboardRow;
  canWrite: boolean;
  onTopup: () => void;
  onWithdrawal: () => void;
  onCorrection: () => void;
}

export const DashboardRowActions: FC<DashboardRowActionsProps> = ({
  row,
  canWrite,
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
        {canWrite && [
          <MenuItem
            key="topup"
            onClick={() => {
              close();
              onTopup();
            }}
          >
            {t('inventory.topup')}
          </MenuItem>,
          <MenuItem
            key="withdrawal"
            onClick={() => {
              close();
              onWithdrawal();
            }}
          >
            {t('inventory.withdrawal')}
          </MenuItem>,
          <MenuItem
            key="correction"
            onClick={() => {
              close();
              onCorrection();
            }}
          >
            {t('inventory.correction')}
          </MenuItem>,
        ]}
        <MenuItem onClick={goToMovements}>{t('inventory.view-movements')}</MenuItem>
        {canWrite ? (
          <MenuItem onClick={goToEditConfig}>{t('inventory.edit-config')}</MenuItem>
        ) : null}
      </Menu>
    </>
  );
};
