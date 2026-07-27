import type { FC } from 'react';
import type { MappedSiteContent } from '@/domains/content/site-content/mappers/search-site-contents.mapper';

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
  row: MappedSiteContent;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export const SiteContentTableRow: FC<Props> = ({ rowNumber, row, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover sx={{ opacity: row.isDeleted ? 0.6 : 1 }}>
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
          {row.contentKey}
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
            <Can perm={PERM.restoreSiteContentApiV1AdminContentSiteSiteContentUuidRestorePost}>
              <Tooltip title={t('content.restore')}>
                <IconButton size="small" onClick={onRestore}>
                  <RotateCcw size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          ) : (
            <>
              <Can perm={PERM.updateSiteContentApiV1AdminContentSiteSiteContentUuidPatch}>
                <Tooltip title={t('content.edit-site')}>
                  <IconButton size="small" onClick={onEdit}>
                    <Pencil size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can perm={PERM.softDeleteSiteContentApiV1AdminContentSiteSiteContentUuidDelete}>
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
