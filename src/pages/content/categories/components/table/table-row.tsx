import type { FC } from 'react';
import type { MappedCoinCategory } from 'src/domains/content/categories/mappers/search-categories.mapper';

import { Trash2, Pencil, RotateCcw } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, TableCell, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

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
        <Typography variant="caption" color="text.secondary">
          {row.slug}
        </Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{row.displayOrder}</Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          {row.isPublished && (
            <Chip label={t('content.is-published')} color="success" size="small" />
          )}
          {row.isFeatured && <Chip label={t('content.is-featured')} color="warning" size="small" />}
          {row.isDeleted && <Chip label={t('content.deleted')} color="error" size="small" />}
        </Stack>
      </TableCell>
      <TableCell align="center">
        <Stack direction="row" justifyContent="center" spacing={0.5}>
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
