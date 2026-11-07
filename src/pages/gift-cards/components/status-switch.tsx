import type { Permission } from '@/auth/permissions.generated';
import type { NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatusType } from '@/api/generated/api';
import type { FC } from 'react';

import { Switch, Tooltip } from '@mui/material';

import { useRoles } from '@/auth/context/use-roles';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface StatusSwitchProps {
  status: CatalogueStatusType;
  perm: Permission;
  disabled?: boolean;
  onChange: (status: CatalogueStatusType) => void;
}

/** Enable/disable: reversible and instant, so unlike delete it asks for no confirmation. */
export const StatusSwitch: FC<StatusSwitchProps> = ({ status, perm, disabled, onChange }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  return (
    <Tooltip title={t(`gift-card.catalogue-status.${status}`)}>
      <span onClick={(event) => event.stopPropagation()}>
        <Switch
          size="small"
          checked={status === 'ACTIVE'}
          disabled={disabled || !can(perm)}
          onChange={(_, checked) => onChange(checked ? 'ACTIVE' : 'INACTIVE')}
          slotProps={{ input: { 'aria-label': t('gift-card.fields.enabled') } }}
        />
      </span>
    </Tooltip>
  );
};
