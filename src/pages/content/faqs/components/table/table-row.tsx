import type { FC } from 'react';
import type { MappedCoinFaq } from 'src/domains/content/faqs/mappers/search-faqs.mapper';

import { Trash2, Pencil, RotateCcw } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, TableCell, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type Props = {
  rowNumber: number;
  row: MappedCoinFaq;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export const FaqTableRow: FC<Props> = ({ rowNumber, row, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  let scope: string;
  if (row.currencyType) scope = row.currencyType;
  else if (row.coinCategoryId) scope = t('content.faq.scope-category');
  else scope = t('content.faq.scope-global');

  return (
    <TableRow hover sx={{ opacity: row.isDeleted ? 0.6 : 1 }}>
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography
          variant="body2"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {row.question}
        </Typography>
      </TableCell>
      <TableCell>
        <Typography variant="caption" color="text.secondary">
          {scope}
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
              <Tooltip title={t('content.edit-faq')}>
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
