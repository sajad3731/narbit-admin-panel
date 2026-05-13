import type { FC } from 'react';
import type { FeatureDisplayType } from 'src/api/generated/api';
import type { MappedSearchFeatures } from 'src/domains/features/mappers/search-features.mapper';

import { SquarePen } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, TableCell, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useAuthContext } from 'src/auth/context/use-auth-context';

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

  const displayTypeMapper: Record<FeatureDisplayType, any> = {
    COMING_SOON: <Chip label={t(`feature-display-types.COMING_SOON`)} color="info" />,
    DISABLE: <Chip label={t(`feature-display-types.DISABLE`)} color="error" />,
    HIDDEN: <Chip label={t(`feature-display-types.HIDDEN`)} color="black" />,
    SHOW: <Chip label={t(`feature-display-types.SHOW`)} color="success" />,
  };

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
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
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {t('unknown')}
        </Typography>
      </TableCell>
      {/* وضعیت پیشفرض */}
      <TableCell align="center">{displayTypeMapper[row.displayType]}</TableCell>
      {/* تگ پیشفرض */}
      <TableCell align="center">
        <Chip label={t(`feature-badges.${row.badge}`)} color="black" variant="soft" />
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
            <IconButton onClick={onRowAction}>
              <SquarePen />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
