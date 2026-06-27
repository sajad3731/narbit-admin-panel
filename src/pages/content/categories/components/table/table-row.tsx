import type { MappedCoinCategory } from '@/domains/content/categories/mappers/search-categories.mapper';
import type { FC } from 'react';

import { Pencil, RotateCcw, Trash2 } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { TChip } from '@/components/translated-chip';
import { ContentFlagChip } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type Props = {
  rowNumber: number;
  row: MappedCoinCategory;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export const CategoryTableRow: FC<Props> = ({ rowNumber, row, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover sx={{ opacity: row.isDeleted ? 0.6 : 1 }}>
      {/* ------------ row ------------ */}
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* ------------ fa name ------------ */}
      <TableCell>
        <Typography variant="body2">{row.nameFa}</Typography>
      </TableCell>
      {/* ------------ slug ------------ */}
      <TableCell>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
          }}
        >
          {row.slug}
        </Typography>
      </TableCell>
      {/* ------------ order ------------ */}
      <TableCell>
        <Typography variant="body2">{row.displayOrder}</Typography>
      </TableCell>
      {/* ------------ status ------------ */}
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          {row.isPublished && <TChip {...ContentFlagChip.published} size="small" />}
          {row.isFeatured && <TChip {...ContentFlagChip.featured} size="small" />}
          {row.isDeleted && <TChip {...ContentFlagChip.deleted} size="small" />}
        </Stack>
      </TableCell>
      {/* ------------ actions ------------ */}
      <TableCell align="center">
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            justifyContent: 'center',
          }}
        >
          {row.isDeleted ? (
            <Can perm={PERM.restoreCoinCategoryApiV1AdminContentCategoriesCategoryUuidRestorePost}>
              <Tooltip title={t('content.restore')}>
                <IconButton size="small" onClick={onRestore}>
                  <RotateCcw size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          ) : (
            <>
              <Can perm={PERM.updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch}>
                <Tooltip title={t('content.edit-category')}>
                  <IconButton size="small" onClick={onEdit}>
                    <Pencil size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can perm={PERM.softDeleteCoinCategoryApiV1AdminContentCategoriesCategoryUuidDelete}>
                <Tooltip title={t('content.delete')}>
                  <IconButton size="small" color="error" onClick={onDelete}>
                    <Trash2 size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
            </>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
};
