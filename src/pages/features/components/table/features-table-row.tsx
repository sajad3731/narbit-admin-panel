import type { FC } from 'react';
import type { MappedSearchFeatures } from 'src/domains/features/mappers/search-features.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useAuthContext } from 'src/auth/context/use-auth-context';
import { TChip } from 'src/components/translated-chip';
import { FeatureBadgeVariants, FeatureStatusChipMapper } from 'src/constants/chips';

// ---------------------------------------------------------------------- //

type FeaturesTableRowProps = {
  rowNumber: number;
  row: MappedSearchFeatures;
  onEditAction?: () => void;
};

export const FeaturesTableRow: FC<FeaturesTableRowProps> = ({ rowNumber, row, onEditAction }) => {
  const { t } = useTranslate('common');

  const { user: admin } = useAuthContext();

  return (
    <TableRow
      hover
      onClick={() => {
        // Drop focus from the focusable SimpleBar scroll wrapper before the dialog
        // opens, so MUI doesn't apply aria-hidden to an element that still holds focus.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        onEditAction?.();
      }}
      sx={{ cursor: 'pointer' }}
    >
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
      {/* <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {t('unknown')}
        </Typography>
      </TableCell> */}
      {/* وضعیت پیشفرض */}
      <TableCell align="center">
        <TChip {...FeatureStatusChipMapper[row.displayType]} />
      </TableCell>
      {/* برچسب نشان */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.badge_label}
        </Typography>
      </TableCell>
      {/* نوع نشان */}
      <TableCell align="center">
        {row.badge_variant && <TChip {...FeatureBadgeVariants[row.badge_variant]} />}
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
    </TableRow>
  );
};
