import type { FC } from 'react';
import type { LabelColor } from 'src/components/label';

import { useTranslate } from 'src/locales';
import { type InventoryMovementType } from 'src/domains/inventory/types';

import { Label } from 'src/components/label';

const MOVEMENT_COLOR: Record<InventoryMovementType, LabelColor> = {
  TRADE_FILL: 'info',
  REBALANCE_TOPUP: 'success',
  REBALANCE_WITHDRAWAL: 'warning',
  INITIAL_SEED: 'secondary',
  CORRECTION: 'default',
};

interface MovementTypeLabelProps {
  movementType: InventoryMovementType;
}

export const MovementTypeLabel: FC<MovementTypeLabelProps> = ({ movementType }) => {
  const { t } = useTranslate('common');
  return (
    <Label color={MOVEMENT_COLOR[movementType]} variant="soft">
      {t(`inventory.movement-types.${movementType}`)}
    </Label>
  );
};
