import type { FC } from 'react';
import type { LabelColor } from 'src/components/label';

import { useTranslate } from 'src/locales';
import { type InventoryState } from 'src/domains/inventory/types';

import { Label } from 'src/components/label';

const STATE_COLOR: Record<InventoryState, LabelColor> = {
  OK: 'default',
  WARN: 'warning',
  ALERT: 'error',
  NEGATIVE: 'error',
};

interface InventoryStateLabelProps {
  state: InventoryState;
}

export const InventoryStateLabel: FC<InventoryStateLabelProps> = ({ state }) => {
  const { t } = useTranslate('common');
  return (
    <Label color={STATE_COLOR[state]} variant={state === 'NEGATIVE' ? 'filled' : 'soft'}>
      {t(`inventory.states.${state}`)}
    </Label>
  );
};
