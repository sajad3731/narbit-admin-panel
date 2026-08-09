import type { VirtualMachineType } from '@/api/generated/api';
import type { NetworkSummary } from '@/domains/configs/network-currencies/mappers/search-network-currency-configs.mapper';
import type { FC } from 'react';

import { Chip, Paper, Skeleton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

// ------------------------------------------------------------ //

interface NetworksCardProps {
  networks: NetworkSummary[];
  loading?: boolean;
  /** The network the table is currently filtered by, if any. */
  selected?: VirtualMachineType | null;
  onSelect?: (network: VirtualMachineType) => void;
}

// ------------------------------------------------------------ //

/**
 * The chains the platform supports. There is no networks endpoint — the list is
 * derived from the currency configs, and a network counts as active while at
 * least one currency on it is active. Selecting one filters the table beside it.
 */
export const NetworksCard: FC<NetworksCardProps> = ({ networks, loading, selected, onSelect }) => {
  const { t } = useTranslate('common');

  return (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Stack direction="column" sx={{ gap: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('network-currencies.networks')}
        </Typography>

        {loading ? (
          <Stack direction="column" sx={{ gap: 1 }}>
            {[...Array(4)].map((_, index) => (
              <Skeleton key={`network skeleton - ${index}`} variant="rounded" height={56} />
            ))}
          </Stack>
        ) : (
          <Stack direction="column" sx={{ gap: 1 }}>
            {networks.map((network) => {
              const isSelected = selected === network.virtualMachineType;

              return (
                <Stack
                  key={network.id}
                  direction="row"
                  onClick={() => onSelect?.(network.virtualMachineType)}
                  sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    px: 2,
                    py: 3.5,
                    borderRadius: 1.5,
                    cursor: 'pointer',
                    bgcolor: isSelected ? 'action.selected' : 'background.neutral',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {t(`network-currencies.virtual-machine-types.${network.virtualMachineType}`)}
                  </Typography>
                  <Chip
                    size="small"
                    variant="soft"
                    color={network.isActive ? 'success' : 'default'}
                    label={network.isActive ? t('active') : t('not-active')}
                  />
                </Stack>
              );
            })}

            {!networks.length && (
              <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
                {t('network-currencies.no-networks')}
              </Typography>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};
