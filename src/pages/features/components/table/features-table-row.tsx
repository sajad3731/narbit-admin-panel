import type { FC } from 'react';
import type { MappedSearchFeatures } from 'src/domains/features/mappers/search-features.mapper';

import { SquarePen } from 'lucide-react';

import { Chip, IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useAuthContext } from 'src/auth/context/use-auth-context';
import { TChip } from 'src/components/translated-chip';
import { FeatureStatusChipMapper } from 'src/constants/chips';

// ---------------------------------------------------------------------- //

type FeaturesTableRowProps = {
  rowNumber: number;
  row: MappedSearchFeatures;
  selected?: boolean;
  onEditAction?: () => void;
};

export const FeaturesTableRow: FC<FeaturesTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onEditAction,
}) => {
  const { t } = useTranslate('common');

  const { user: admin } = useAuthContext();

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* آیدی فیچر */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.identifier}
        </Typography>
      </TableCell>
      {/* نام فیچر */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.name}
        </Typography>
      </TableCell>
      {/* توضیحات */}
      {/* TODO: need to add */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {t('unknown')}
        </Typography>
      </TableCell>
      {/* وضعیت پیشفرض */}
      <TableCell align="center">
        <TChip {...FeatureStatusChipMapper[row.displayType]} />
      </TableCell>
      {/* تگ پیشفرض */}
      <TableCell align="center">
        {row.badge && (
          <Chip label={t(`feature-badges.${row.badge}`)} color="default" variant="soft" />
        )}
      </TableCell>
      {/* والد */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.parent?.name || '-'}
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
            <IconButton onClick={onEditAction}>
              <SquarePen />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
