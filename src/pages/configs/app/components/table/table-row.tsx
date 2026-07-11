import type { FC } from 'react';

import { Button, Link, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import type { AppConfigOutputDTOV1 } from '@/api/generated/api';
import { useTranslate } from '@/locales';
import { blurThenRun } from '@/utils/blur-then-run';
import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------

type AppConfigsTableRowProps = {
  rowNumber: number;
  row: AppConfigOutputDTOV1;
  onRowAction?: () => void;
};

export const AppConfigsTableRow: FC<AppConfigsTableRowProps> = ({
  rowNumber,
  row,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} tabIndex={-1} onClick={blurThenRun(onRowAction)}>

      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* Required Version */}
      <TableCell align="center">
        <Typography variant="body2">{row.force_update_version}</Typography>
      </TableCell>
      {/* Required Description */}
      <TableCell align="center">
        <Tooltip title={row.force_update_message}>
          <Typography
            variant="body2"
            noWrap
            sx={{
              maxWidth: 150,
              textOverflow: 'ellipsis',
              textAlign: 'center',
              m: 'auto',
            }}
          >
            {row.force_update_message}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* Optional Version */}
      <TableCell align="center">
        <Typography variant="body2">{row.optional_update_version}</Typography>
      </TableCell>
      {/* Optional Description */}
      <TableCell align="center">
        <Tooltip title={row.optional_update_message}>
          <Typography
            variant="body2"
            noWrap
            sx={{
              maxWidth: 150,
              textOverflow: 'ellipsis',
              textAlign: 'center',
              m: 'auto',
            }}
          >
            {row.optional_update_message}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* Web Version */}
      <TableCell align="center">
        <Typography variant="body2">{row.web_version}</Typography>
      </TableCell>
      {/* By */}
      <TableCell align="center">
        <Typography variant="body2">{row.created_by_admin}</Typography>
      </TableCell>
      {/* Date */}
      <TableCell align="center">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
      {/* Action */}
      <TableCell align="center">
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
          }}
        >
          <Button
            size="small"
            LinkComponent={Link}
            variant="soft"
            color="info"
            href={row.update_link!}
            disabled={!row.update_link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            {t('update-link')}
          </Button>
          <Button
            size="small"
            LinkComponent={Link}
            variant="soft"
            color="info"
            href={row.website_url!}
            disabled={!row.website_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            {t('website-address')}
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
