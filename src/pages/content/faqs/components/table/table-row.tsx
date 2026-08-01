import type { MappedCoinFaq } from '@/domains/content/faqs/mappers/search-faqs.mapper';
import type { FC } from 'react';

import { Pencil, RotateCcw, Trash2 } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { TChip } from '@/components/translated-chip';
import { ContentFlagChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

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
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
          }}
        >
          {scope}
        </Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{row.displayOrder}</Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          {row.isPublished && <TChip {...ContentFlagChipMapper.published} size="small" />}
          {row.isDeleted && <TChip {...ContentFlagChipMapper.deleted} size="small" />}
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
            <Can perm={PERM.contentRestoreCoinFaq}>
              <Tooltip title={t('content.restore')}>
                <IconButton size="small" onClick={onRestore}>
                  <RotateCcw size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          ) : (
            <>
              <Can perm={PERM.contentUpdateCoinFaq}>
                <Tooltip title={t('content.edit-faq')}>
                  <IconButton size="small" onClick={onEdit}>
                    <Pencil size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can perm={PERM.contentSoftDeleteCoinFaq}>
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
