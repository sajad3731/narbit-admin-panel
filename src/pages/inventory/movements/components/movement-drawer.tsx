import type { FC } from 'react';
import type { MappedInventoryMovement } from 'src/domains/inventory/mappers/search-inventory-movements.mapper';

import { X } from 'lucide-react';

import { Box, Stack, Drawer, IconButton, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useTranslate } from 'src/locales';
import { formatInventoryBalance } from 'src/domains/inventory/utils';

import { ShowWithLogo } from 'src/components/show-with-logo';

import { MovementTypeLabel } from '../../components/movement-type-label';

interface MovementDrawerProps {
  movement: MappedInventoryMovement | null;
  onClose: () => void;
}

const Row: FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Stack direction="row" justifyContent="space-between" gap={2} py={1}>
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
    <Box sx={{ wordBreak: 'break-all', textAlign: 'end' }}>{value}</Box>
  </Stack>
);

export const MovementDrawer: FC<MovementDrawerProps> = ({ movement, onClose }) => {
  const { t } = useTranslate('common');

  return (
    <Drawer
      anchor="left"
      open={Boolean(movement)}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: 480 } } } }}
    >
      {movement ? (
        <Box p={3}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h6">{t('details')}</Typography>
            <IconButton size="small" onClick={onClose}>
              <X />
            </IconButton>
          </Stack>

          <Row
            label={t('inventory.movement-type')}
            value={<MovementTypeLabel movementType={movement.movementType} />}
          />
          <Row label={t('inventory.provider')} value={movement.providerName} />
          <Row
            label={t('inventory.currency')}
            value={
              <ShowWithLogo
                url={movement.currencyMeta?.logo_url}
                name={movement.currencyMeta?.persian_name}
                code={movement.currencyType}
                stackProps={{ justifyContent: 'flex-end' }}
              />
            }
          />
          <Row
            label={t('inventory.signed-amount')}
            value={formatInventoryBalance(movement.signedAmount, movement.currencyMeta)}
          />
          <Row label={t('inventory.unit-price')} value={movement.unitPrice ?? '—'} />
          <Row label={t('inventory.reference')} value={movement.referenceType ?? '—'} />
          <Row label={t('inventory.reference-uuid')} value={movement.referenceUuid ?? '—'} />
          <Row
            label={t('inventory.created-by')}
            value={movement.createdByAdmin ?? t('inventory.system')}
          />
          <Row label={t('inventory.notes')} value={movement.notes ?? '—'} />
          <Row
            label={t('inventory.timestamp')}
            value={toJalali(movement.createdAt, 'YYYY/MM/DD HH:mm')}
          />
        </Box>
      ) : null}
    </Drawer>
  );
};
