import type { MappedSearchFeatures } from '@/domains/features/mappers/search-features.mapper';
import type { FC } from 'react';

import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { useAuthContext } from '@/auth/context/use-auth-context';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { FeatureStatusChipMapper } from '@/constants/chips';

// ---------------------------------------------------------------------- //

type FeaturesTableRowProps = {
  rowNumber: number;
  row: MappedSearchFeatures;
  onRowClick?: () => void;
  onActionBtnClick?: () => void;
};

export const FeaturesTableRow: FC<FeaturesTableRowProps> = ({
  rowNumber,
  row,
  onRowClick,
  onActionBtnClick,
}) => {
  const { t } = useTranslate('common');

  const { user: admin } = useAuthContext();

  return (
    <TableRow
      hover
      onClick={(e) => {
        // e.preventDefault();
        // e.stopPropagation();
        // Drop focus from the focusable SimpleBar scroll wrapper before the dialog
        // opens, so MUI doesn't apply aria-hidden to an element that still holds focus.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        onRowClick?.();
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
      {/* وضعیت پیشفرض */}
      <TableCell align="left">
        <TChip {...FeatureStatusChipMapper[row.displayType]} />
      </TableCell>
      {/* تگ پیشفرض */}
      <TableCell align="left">
        {row.badge_label && (
          <Typography variant="body2" dir="ltr">
            {row.badge_label}
          </Typography>
        )}
      </TableCell>
      {/* نوع تگ */}
      <TableCell align="left">
        {row.badge_variant && (
          <Typography variant="body2" dir="ltr">
            {t(`feature-badge-variants.${row.badge_variant}`)}
          </Typography>
        )}
      </TableCell>
      {/* والد */}
      <TableCell align="left">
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
      <TableCell align="left">
        <Can perm={PERM.assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost}>
          <Button
            size="small"
            variant="soft"
            color="info"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onActionBtnClick?.();
            }}
          >
            {t('flagging')}
          </Button>
        </Can>
      </TableCell>
    </TableRow>
  );
};
