import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { MappedSearchFeatures } from 'src/domains/features/mappers/search-features.mapper';

import { X, SquarePen, CheckCircle2 } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, TableCell, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useAuthContext } from 'src/auth/context/use-auth-context';

// ----------------------------------------------------------------------

interface StatusChip {
  status: boolean;
  onlyIcon?: boolean;
}

const StatusChip: FC<StatusChip> = ({ status, onlyIcon = false }) => {
  const { t } = useTranslate();

  const label: ChipProps['label'] = status ? t('active') : t('not-active');
  const color: ChipProps['color'] = status ? 'success' : 'error';
  const icon: ChipProps['icon'] = status ? <CheckCircle2 size={16} /> : <X size={16} />;

  if (onlyIcon) {
    return (
      <Chip
        component="div"
        variant="soft"
        color={color}
        icon={icon}
        slotProps={{
          label: {
            sx: {
              display: 'none',
            },
          },
        }}
        sx={{
          width: 34,
          height: 24,
          pr: 1.3,
        }}
      />
    );
  } else {
    return <Chip component="div" variant="soft" label={label} color={color} />;
  }
};

// ----------------------------------------------------------------------

type FeaturesTableRowProps = {
  rowNumber: number;
  row: MappedSearchFeatures;
  selected?: boolean;
  onRowAction?: () => void;
};

export const FeaturesTableRow: FC<FeaturesTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  const { user: admin } = useAuthContext();

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* آیدی فیچر */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.id}
        </Typography>
      </TableCell>
      {/* نام فیچر */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.name}
        </Typography>
      </TableCell>
      {/* توضیحات */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr" />
      </TableCell>
      {/* وضعیت پیشفرض */}
      <TableCell align="center">
        {row.displayType}
        {/* <StatusChip status={row.displayType} /> */}
      </TableCell>
      {/* تگ پیشفرض */}
      <TableCell align="center">
        {row.badge}
        {/* <Chip label="" color="black" variant="soft" /> */}
      </TableCell>
      {/* والد */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.parent?.name}
        </Typography>
      </TableCell>
      {/* ساخته شده توسط */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.createdByAdmin ? admin?.name : t('user')}
        </Typography>
      </TableCell>
      {/* عملیات */}
      <TableCell align="center">
        <Stack direction="row" alignItems="center" justifyContent="center">
          <Tooltip title={t('edit-notification')}>
            <IconButton onClick={onRowAction}>
              <SquarePen />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
