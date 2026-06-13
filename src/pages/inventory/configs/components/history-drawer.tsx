import type { FC } from 'react';
import type { MappedInventoryConfig } from 'src/domains/inventory/mappers/search-inventory-configs.mapper';

import { X } from 'lucide-react';

import {
  Box,
  Stack,
  Drawer,
  Divider,
  IconButton,
  Typography,
  CircularProgress,
} from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useTranslate } from 'src/locales';
import { useSearchInventoryConfigs } from 'src/domains/inventory/hooks/useSearchInventoryConfigs';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  providerName: string | null;
  currencyType: string | null;
}

const fieldsToDiff: Array<{ key: keyof MappedInventoryConfig; label: string }> = [
  { key: 'desiredBalance', label: 'desired_balance' },
  { key: 'trackMovements', label: 'track_movements' },
  { key: 'enforcementMode', label: 'enforcement_mode' },
  { key: 'warnDeviationPercent', label: 'warn_deviation_percent' },
  { key: 'alertDeviationPercent', label: 'alert_deviation_percent' },
];

const diffRows = (current: MappedInventoryConfig, previous: MappedInventoryConfig | undefined) =>
  fieldsToDiff
    .map(({ key, label }) => {
      const after = String(current[key] ?? '—');
      const before = previous ? String(previous[key] ?? '—') : '—';
      return { key: label, before, after, changed: !previous || before !== after };
    })
    .filter((row) => row.changed);

export const HistoryDrawer: FC<HistoryDrawerProps> = ({
  open,
  onClose,
  providerName,
  currencyType,
}) => {
  const { t } = useTranslate('common');

  const { data, isFetching } = useSearchInventoryConfigs(
    {
      page: 0,
      rowsPerPage: 100,
      providerName,
      currencyType,
      includeArchived: true,
    },
    { query: { enabled: open && Boolean(providerName && currencyType) } }
  );

  const sorted = [...(data?.rows ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: 520 } } } }}
    >
      <Box
        sx={{
          p: 3,
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Typography variant="h6">{t('inventory.history')}</Typography>
          <IconButton size="small" onClick={onClose}>
            <X />
          </IconButton>
        </Stack>
        {isFetching ? <CircularProgress size={20} /> : null}
        {!isFetching && sorted.length === 0 ? (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('inventory.no-configs')}
          </Typography>
        ) : null}
        {sorted.map((row, idx) => {
          const previous = sorted[idx + 1];
          const diffs = diffRows(row, previous);
          return (
            <Box key={row.id} sx={{ py: 2 }}>
              <Stack
                direction="row"
                sx={{
                  justifyContent: 'space-between',
                  mb: 1,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')} ·{' '}
                  {row.updatedByAdmin ?? row.createdByAdmin ?? t('inventory.system')}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {row.isArchived ? 'archived' : 'active'}
                </Typography>
              </Stack>
              {diffs.length === 0 ? (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  — initial version —
                </Typography>
              ) : (
                <Stack
                  sx={{
                    gap: 0.5,
                  }}
                >
                  {diffs.map((d) => (
                    <Typography key={d.key} variant="caption">
                      <strong>{d.key}</strong>: {d.before} → {d.after}
                    </Typography>
                  ))}
                </Stack>
              )}
              <Divider sx={{ mt: 2 }} />
            </Box>
          );
        })}
      </Box>
    </Drawer>
  );
};
