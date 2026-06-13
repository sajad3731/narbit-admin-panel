import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X } from 'lucide-react';

import {
  Box,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import type { MappedInventoryMovement } from 'src/domains/inventory/mappers/search-inventory-movements.mapper';
import { ShowWithLogo } from 'src/components/show-with-logo';
import { toJalali } from 'src/utils/date';
import { ShowCurrency } from 'src/components/show-currency';
import { TChip } from 'src/components/translated-chip';
import { MovementTypeChipMapper } from 'src/constants/chips';

const Row: FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Stack
    direction="row"
    sx={{
      justifyContent: 'space-between',
      gap: 2,
      py: 1,
    }}
  >
    <Typography
      variant="body2"
      sx={{
        color: 'text.secondary',
      }}
    >
      {label}
    </Typography>
    <Box sx={{ wordBreak: 'break-all', textAlign: 'end' }}>{value}</Box>
  </Stack>
);

interface MovementDetailsModalProps extends DialogProps {
  movement?: MappedInventoryMovement | null;
}

export const MovementDetailsModal: FC<MovementDetailsModalProps> = ({
  movement,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  return (
    <Dialog {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('details')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ position: 'relative' }} className="ss02">
        {movement?.movementType && (
          <Row
            label={t('inventory.movement-type')}
            value={<TChip {...MovementTypeChipMapper[movement.movementType]} />}
          />
        )}

        <Row label={t('inventory.provider')} value={movement?.providerName} />
        <Row
          label={t('inventory.currency')}
          value={
            <ShowWithLogo
              url={movement?.currencyMeta?.logo_url}
              name={movement?.currencyMeta?.persian_name}
              code={movement?.currencyType}
              stackProps={{ sx: { justifyContent: 'flex-end' } }}
            />
          }
        />
        <Row
          label={t('inventory.signed-amount')}
          value={<ShowCurrency value={movement?.signedAmount} currencyType=" " />}
        />
        <Row label={t('inventory.unit-price')} value={movement?.unitPrice ?? '—'} />
        <Row label={t('inventory.reference')} value={movement?.referenceType ?? '—'} />
        <Row label={t('inventory.reference-uuid')} value={movement?.referenceUuid ?? '—'} />
        <Row
          label={t('inventory.created-by')}
          value={movement?.createdByAdmin ?? t('inventory.system')}
        />
        <Row label={t('inventory.notes')} value={movement?.notes ?? '—'} />
        <Row
          label={t('inventory.timestamp')}
          value={toJalali(movement?.createdAt, 'YYYY/MM/DD HH:mm')}
        />
      </DialogContent>
      <DialogActions>
        <Button variant="soft" onClick={closeFormHandler} size="large">
          {t('close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
