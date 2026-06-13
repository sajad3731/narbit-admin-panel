import type { FC } from 'react';
import type { MappedCoinDescription } from 'src/domains/content/descriptions/mappers/search-descriptions.mapper';

import { Trash2, Pencil, RotateCcw } from 'lucide-react';

import { Stack, Tooltip, TableRow, TableCell, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TChip } from 'src/components/translated-chip';
import { ContentFlagChip } from 'src/constants/chips';

// ----------------------------------------------------------------------

type Props = {
  rowNumber: number;
  row: MappedCoinDescription;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export const DescriptionTableRow: FC<Props> = ({ rowNumber, row, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover sx={{ opacity: row.isDeleted ? 0.6 : 1 }}>
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{row.currencyType}</Typography>
      </TableCell>
      <TableCell>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {row.shortIntro ?? '-'}
        </Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          {row.isPublished && <TChip {...ContentFlagChip.published} size="small" />}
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
              <Tooltip title={t('content.edit-description')}>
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
