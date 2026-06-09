import type { FC } from 'react';
import type { MappedInventoryConfig } from 'src/domains/inventory/mappers/search-inventory-configs.mapper';

import { Box, Stack, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useTranslate } from 'src/locales';

import { Label } from 'src/components/label';
import { ShowWithLogo } from 'src/components/show-with-logo';

// ----------------------------------------------------------------------

type ConfigsTableRowProps = {
  row: MappedInventoryConfig;
  canWrite: boolean;
  onEdit: () => void;
  onViewHistory: () => void;
};

export const ConfigsTableRow: FC<ConfigsTableRowProps> = ({
  row,
  canWrite,
  onEdit,
  onViewHistory,
}) => {
  const { t } = useTranslate('common');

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
      <TableCell>{row.desiredBalance}</TableCell>

      {/* track-movements */}
      <TableCell>
        <Label color={row.trackMovements ? 'success' : 'default'} variant="soft">
          {row.trackMovements ? t('active') : t('not-active')}
        </Label>
      </TableCell>

      {/* enforcement-mode */}
      <TableCell>
        <Label
          color={row.enforcementMode === 'BLOCK_ON_EMPTY' ? 'error' : 'default'}
          variant="soft"
        >
          {t(`inventory.enforcement-modes.${row.enforcementMode}`)}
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
          <Typography variant="caption" dir="ltr" display="block">
            {toJalali(row.updatedAt, 'YYYY/MM/DD HH:mm')}
          </Typography>
          {row.updatedByAdmin ? (
            <Typography variant="caption" display="block" color="text.secondary">
              {row.updatedByAdmin}
            </Typography>
          ) : null}
        </Box>
      </TableCell>

      {/* actions */}
      <TableCell>
        <Stack direction="row" gap={0.5}>
          {canWrite && !row.isArchived ? (
            <Typography
              variant="caption"
              sx={{ cursor: 'pointer', color: 'primary.main' }}
              onClick={onEdit}
            >
              {t('inventory.edit-config')}
            </Typography>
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
