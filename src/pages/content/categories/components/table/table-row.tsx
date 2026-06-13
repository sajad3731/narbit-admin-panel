import type { FC } from 'react';
import type { MappedCoinCategory } from 'src/domains/content/categories/mappers/search-categories.mapper';

import { Trash2, Pencil, RotateCcw } from 'lucide-react';

import { Stack, Tooltip, TableRow, TableCell, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TChip } from 'src/components/translated-chip';
import { ContentFlagChip } from 'src/constants/chips';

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
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{row.nameFa}</Typography>
      </TableCell>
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
      <TableCell>
        <Typography variant="body2">{row.displayOrder}</Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          {row.isPublished && <TChip {...ContentFlagChip.published} size="small" />}
          {row.isFeatured && <TChip {...ContentFlagChip.featured} size="small" />}
          {row.isDeleted && <TChip {...ContentFlagChip.deleted} size="small" />}
        </Stack>
      </TableCell>
      <TableCell align="center">
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            justifyContent: 'center',
          }}
        >
          {row.isDeleted ? (
            <Tooltip title={t('content.restore')}>
              <IconButton size="small" onClick={onRestore}>
                <RotateCcw size={16} />
              </IconButton>
            </Tooltip>
          ) : (
            <>
              <Tooltip title={t('content.edit-category')}>
                <IconButton size="small" onClick={onEdit}>
                  <Pencil size={16} />
                </IconButton>
              </Tooltip>
              <Tooltip title={t('content.delete')}>
                <IconButton size="small" color="error" onClick={onDelete}>
                  <Trash2 size={16} />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
};
