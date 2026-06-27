import type { FC } from 'react';
import type { MappedContentFile } from '@/domains/content/content-files/mappers/search-content-files.mapper';

import { Pencil, Trash2, RotateCcw } from 'lucide-react';

import { Box, Card, Stack, Tooltip, IconButton, Typography, CardContent } from '@mui/material';

import { useTranslate } from '@/locales';
import { TChip } from '@/components/translated-chip';
import { ContentFlagChip } from '@/constants/chips';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type FileCardProps = {
  file: MappedContentFile;
  onEdit: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

const formatSize = (bytes: number | null) => {
  if (!bytes) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const FileCard: FC<FileCardProps> = ({ file, onEdit, onDelete, onRestore }) => {
  const { t } = useTranslate('common');

  const isImage = file.mimeType?.startsWith('image/');

  return (
    <Card variant="outlined" sx={{ opacity: file.isDeleted ? 0.6 : 1 }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: 140,
          bgcolor: 'background.neutral',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {isImage && file.url ? (
          <img
            src={file.url}
            alt={file.altText ?? file.fileName}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        ) : (
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {file.mimeType ?? 'file'}
          </Typography>
        )}
        {file.isDeleted && (
          <TChip
            {...ContentFlagChip.deleted}
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8 }}
          />
        )}
      </Box>
      <CardContent sx={{ p: 2 }}>
        <Stack spacing={0.5} sx={{ minHeight: 60 }}>
          <Tooltip title={file.fileName} placement="top">
            <Typography variant="subtitle2" noWrap>
              {file.fileName}
            </Typography>
          </Tooltip>
          <Typography
            variant="caption"
            noWrap
            sx={{
              color: 'text.secondary',
            }}
          >
            {file.altText || '—'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {formatSize(file.sizeBytes)}
          </Typography>
        </Stack>
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            justifyContent: 'flex-end',
            mt: 1,
          }}
        >
          {file.isDeleted ? (
            <Can perm={PERM.restoreContentFileApiV1AdminContentFilesFileUuidRestorePost}>
              <Tooltip title={t('content.restore')}>
                <IconButton size="small" onClick={onRestore}>
                  <RotateCcw size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          ) : (
            <>
              <Can perm={PERM.updateContentFileApiV1AdminContentFilesFileUuidPatch}>
                <Tooltip title={t('content.edit-file')}>
                  <IconButton size="small" onClick={onEdit}>
                    <Pencil size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can perm={PERM.softDeleteContentFileApiV1AdminContentFilesFileUuidDelete}>
                <Tooltip title={t('content.delete')}>
                  <IconButton size="small" color="error" onClick={onDelete}>
                    <Trash2 size={16} />
                  </IconButton>
                </Tooltip>
              </Can>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
