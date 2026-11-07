import type { Permission } from '@/auth/permissions.generated';
import type { FC } from 'react';

import { Pencil, Trash2 } from 'lucide-react';

import { IconButton, Stack, Tooltip } from '@mui/material';

import { Can } from '@/auth/guard';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface RowActionsProps {
  editPerm: Permission;
  deletePerm: Permission;
  onEdit: () => void;
  onDelete: () => void;
}

export const RowActions: FC<RowActionsProps> = ({ editPerm, deletePerm, onEdit, onDelete }) => {
  const { t } = useTranslate('common');

  return (
    <Stack
      direction="row"
      sx={{ justifyContent: 'center' }}
      onClick={(event) => event.stopPropagation()}
    >
      <Can perm={editPerm}>
        <Tooltip title={t('gift-card.actions.edit')}>
          <IconButton size="small" aria-label={t('gift-card.actions.edit')} onClick={onEdit}>
            <Pencil size={18} />
          </IconButton>
        </Tooltip>
      </Can>
      <Can perm={deletePerm}>
        <Tooltip title={t('gift-card.actions.delete')}>
          <IconButton
            size="small"
            color="error"
            aria-label={t('gift-card.actions.delete')}
            onClick={onDelete}
          >
            <Trash2 size={18} />
          </IconButton>
        </Tooltip>
      </Can>
    </Stack>
  );
};
