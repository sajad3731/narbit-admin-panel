import type { Permission } from '@/auth/permissions.generated';
import type { FC } from 'react';

import { EllipsisVertical } from 'lucide-react';
import { useState } from 'react';

import { IconButton, Menu, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

export type InventoryRowAction = 'topup' | 'withdrawal' | 'correction' | 'edit-config';

/** Each entry opens a dialog that submits to exactly this endpoint. */
const ACTIONS: { action: InventoryRowAction; label: string; perm: Permission }[] = [
  { action: 'topup', label: 'inventory.topup', perm: PERM.otcRecordTopup },
  { action: 'withdrawal', label: 'inventory.withdrawal', perm: PERM.otcRecordWithdrawal },
  { action: 'correction', label: 'inventory.correction', perm: PERM.otcRecordCorrection },
  {
    action: 'edit-config',
    label: 'inventory.edit-config',
    perm: PERM.otcUpdateOtcProviderInventoryConfig,
  },
];

// ----------------------------------------------------------------------

interface InventoryRowActionsProps {
  onAction: (action: InventoryRowAction) => void;
}

export const InventoryRowActions: FC<InventoryRowActionsProps> = ({ onAction }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const allowed = ACTIONS.filter(({ perm }) => can(perm));
  if (!allowed.length) return null;

  return (
    <>
      <IconButton size="small" onClick={(event) => setAnchorEl(event.currentTarget)}>
        <EllipsisVertical size={20} />
      </IconButton>
      <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
        {allowed.map(({ action, label }) => (
          <MenuItem
            key={action}
            onClick={() => {
              setAnchorEl(null);
              onAction(action);
            }}
          >
            {t(label)}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
