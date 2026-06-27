import type { FC } from 'react';
import type { MappedCoinArticle } from '@/domains/content/articles/mappers/search-articles.mapper';

import { Trash2, Pencil, RotateCcw } from 'lucide-react';

import { Stack, Tooltip, TableRow, TableCell, IconButton, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { TChip } from '@/components/translated-chip';
import { ContentFlagChip } from '@/constants/chips';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type Props = {
  rowNumber: number;
  row: MappedCoinArticle;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export const ArticleTableRow: FC<Props> = ({ rowNumber, row, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  let scope: string;
  if (row.currencyType) scope = row.currencyType;
  else if (row.coinCategoryId) scope = t('content.article.scope-category');
  else scope = t('content.article.scope-global');

  return (
    <TableRow hover sx={{ opacity: row.isDeleted ? 0.6 : 1 }}>
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{row.title}</Typography>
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
            <Can perm={PERM.restoreCoinArticleApiV1AdminContentArticlesArticleUuidRestorePost}>
              <Tooltip title={t('content.restore')}>
                <IconButton size="small" onClick={onRestore}>
                  <RotateCcw size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          ) : (
            <>
              <Can perm={PERM.updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch}>
                <Tooltip title={t('content.edit-article')}>
                  <IconButton size="small" onClick={onEdit}>
                    <Pencil size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can perm={PERM.softDeleteCoinArticleApiV1AdminContentArticlesArticleUuidDelete}>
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
