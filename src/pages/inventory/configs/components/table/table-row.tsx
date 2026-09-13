import type { FC } from 'react';
import type { LabelColor } from '@/components/label';
import type { MappedInventoryConfig } from '@/domains/inventory/mappers/search-inventory-configs.mapper';

import { Box, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { ShowWithLogo } from '@/components/show-with-logo';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { ShowCurrency } from '@/components/show-currency';
import { EnforcementModeChipMapper, TrackMovementsChipMapper } from '@/constants/chips';

// ----------------------------------------------------------------------

type ConfigsTableRowProps = {
  row: MappedInventoryConfig;
  onEdit: () => void;
  onViewHistory: () => void;
};

export const ConfigsTableRow: FC<ConfigsTableRowProps> = ({ row, onEdit, onViewHistory }) => {
  const { t } = useTranslate('common');

  const trackChip = TrackMovementsChipMapper[String(row.trackMovements) as 'true' | 'false'];
  const enforcementChip = EnforcementModeChipMapper[row.enforcementMode];

  return (
    <TableRow hover>
      {/* provider */}
      <TableCell>{row.providerName}</TableCell>
      {/* currency */}
      <TableCell>
        <ShowWithLogo
          url={row.currencyMeta?.logo_url}
          name={row.currencyMeta?.persian_name}
          code={row.currencyType}
        />
      </TableCell>
      {/* desired-balance */}
      <TableCell>
        {/* Falls back to the code: with no currency at all ShowCurrency would take
            a crypto balance for rial and drop its decimals. */}
        <ShowCurrency
          value={row.desiredBalance}
          currencyType={row.currencyMeta?.persian_name ?? row.currencyType}
        />
      </TableCell>
      {/* track-movements */}
      <TableCell>
        <Label color={trackChip.color as LabelColor} variant="soft">
          {t(trackChip.label as string)}
        </Label>
      </TableCell>
      {/* enforcement-mode */}
      <TableCell>
        <Label color={enforcementChip.color as LabelColor} variant="soft">
          {t(enforcementChip.label as string)}
        </Label>
      </TableCell>
      {/* warn-deviation-percent */}
      <TableCell>{row.warnDeviationPercent ?? '—'}</TableCell>
      {/* alert-deviation-percent */}
      <TableCell>{row.alertDeviationPercent ?? '—'}</TableCell>
      {/* created-at */}
      <TableCell dir="ltr">{toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')}</TableCell>
      {/* update */}
      <TableCell>
        <Box>
          <Typography
            variant="caption"
            dir="ltr"
            sx={{
              display: 'block',
            }}
          >
            {toJalali(row.updatedAt, 'YYYY/MM/DD HH:mm')}
          </Typography>
          {row.updatedByAdmin ? (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                color: 'text.secondary',
              }}
            >
              {row.updatedByAdmin}
            </Typography>
          ) : null}
        </Box>
      </TableCell>
      {/* actions */}
      <TableCell>
        <Stack
          direction="row"
          sx={{
            gap: 0.5,
          }}
        >
          {!row.isArchived ? (
            <Can perm={PERM.otcUpdateOtcProviderInventoryConfig}>
              <Typography
                variant="caption"
                sx={{ cursor: 'pointer', color: 'primary.main' }}
                onClick={onEdit}
              >
                {t('inventory.edit-config')}
              </Typography>
            </Can>
          ) : null}
          <Typography
            variant="caption"
            sx={{ cursor: 'pointer', color: 'primary.main' }}
            onClick={onViewHistory}
          >
            {t('inventory.view-history')}
          </Typography>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
