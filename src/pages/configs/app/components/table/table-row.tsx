import type { FC } from 'react';
import type { MappedSearchMarketConfigs } from 'src/domains/configs/markets/mappers/search-market-configs.mapper';

import { Button, Link, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type AppConfigsTableRowProps = {
  rowNumber: number;
  row: MappedSearchMarketConfigs;
  selected?: boolean;
  onRowAction?: () => void;
};

export const AppConfigsTableRow: FC<AppConfigsTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow
      hover
      selected={selected}
      aria-checked={selected}
      tabIndex={-1}
      onClick={onRowAction}
      sx={{ cursor: 'pointer' }}
    >
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* Required Version */}
      <TableCell align="left" />
      {/* Required Description */}
      <TableCell align="left" />
      {/* Optional Version */}
      <TableCell align="center" />
      {/* Optional Description */}
      <TableCell align="right" />
      {/* Web Version */}
      <TableCell align="center" />
      {/* By */}
      <TableCell align="center" />
      {/* Date */}
      <TableCell align="center" />
      {/* Action */}
      <TableCell align="center">
        <Stack direction="row" alignItems="center" justifyContent="center" gap={1}>
          <Button LinkComponent={Link} variant="soft" color="info" href="" target="blank">
            {t('update-link')}
          </Button>
          <Button LinkComponent={Link} variant="soft" color="info" href="">
            {t('website-address')}
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
