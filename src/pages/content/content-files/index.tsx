import type { FC } from 'react';
import type { MappedContentFile } from 'src/domains/content/content-files/mappers/search-content-files.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Box,
  Button,
  FormControlLabel,
  Grid,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { useDeleteContentFile } from 'src/domains/content/content-files/hooks/useDeleteContentFile';
import { useRestoreContentFile } from 'src/domains/content/content-files/hooks/useRestoreContentFile';
import { useSearchContentFiles } from 'src/domains/content/content-files/hooks/useSearchContentFiles';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';
import { TablePaginationCustom, useTable } from 'src/components/table';

import { LoadingSection } from 'src/components/loading-section';
import { FileCard } from './components/file-card';
import { ConfirmModal } from './components/modal/confirm-modal';
import { EditFileModal } from './components/modal/edit-modal';
import { UploadFileModal } from './components/modal/upload-modal';
import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ------------------------------------------------------------ //

const ContentFilesPage: FC = () => {
  // =============== STATES =============== //
  const [showUpload, setShowUpload] = useState<boolean>(false);
  const [editFile, setEditFile] = useState<MappedContentFile | null>(null);
  const [deleteFile, setDeleteFile] = useState<MappedContentFile | null>(null);
  const [restoreFile, setRestoreFile] = useState<MappedContentFile | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const table = useTable({ defaultRowsPerPage: 25 });

  // =============== FORM =============== //
  const methods = useForm<FiltersFormValues>({
    resolver: zodResolver(getFiltersSchema(t) as any),
    defaultValues: filtersDefaultValues,
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const includeDeleted = useWatch({ control: methods.control, name: 'includeDeleted' });
  const debouncedSearch = useDebounce(search ?? '', 500);

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      mimeType: debouncedSearch,
      includeDeleted,
    }),
    [table.page, table.rowsPerPage, debouncedSearch, includeDeleted]
  );

  const params = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useSearchContentFiles(params);

  const rows = data?.rows ?? [];

  // =============== MUTATIONS =============== //
  const { mutateAsync: deleteFileAsync, isPending: deleteLoading } = useDeleteContentFile(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteFile(null);
  });

  const { mutateAsync: restoreFileAsync, isPending: restoreLoading } = useRestoreContentFile(() => {
    toast.success(tMessages('content.restored'));
    setRestoreFile(null);
  });

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteFile) return;
    try {
      await deleteFileAsync({ id: deleteFile.id });
    } catch {
      // interceptor toasts
    }
  }, [deleteFile, deleteFileAsync]);

  const handleConfirmRestore = useCallback(async () => {
    if (!restoreFile) return;
    try {
      await restoreFileAsync({ id: restoreFile.id });
    } catch {
      // interceptor toasts
    }
  }, [restoreFile, restoreFileAsync]);

  return (
    <Stack
      direction="column"
      sx={{
        rowGap: 3,
        my: 3,
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="h4">{t('content.files')}</Typography>
        <Button variant="contained" onClick={() => setShowUpload(true)}>
          {t('content.upload-file')}
        </Button>
      </Stack>
      <Paper sx={{ p: 2 }}>
        <Form methods={methods}>
          <Grid
            container
            spacing={2}
            sx={{
              alignItems: 'center',
            }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Field.Text name="search" label={t('content.file.mime-type')} placeholder="image/" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(includeDeleted)}
                    onChange={(_, checked) =>
                      methods.setValue('includeDeleted', checked, { shouldDirty: true })
                    }
                  />
                }
                label={t('content.show-deleted')}
              />
            </Grid>
          </Grid>
        </Form>
      </Paper>
      <Paper sx={{ p: 2, minHeight: 200, position: 'relative' }}>
        <LoadingSection show={isFetching} />
        {rows.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
              }}
            >
              {t('content.file.no-files')}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {rows.map((file) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={file.id}>
                <FileCard
                  file={file}
                  onEdit={() => setEditFile(file)}
                  onDelete={() => setDeleteFile(file)}
                  onRestore={() => setRestoreFile(file)}
                />
              </Grid>
            ))}
          </Grid>
        )}
        <TablePaginationCustom
          page={table.page}
          count={data?.total || 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <UploadFileModal open={showUpload} onClose={() => setShowUpload(false)} />
      <EditFileModal file={editFile} open={Boolean(editFile)} onClose={() => setEditFile(null)} />
      <ConfirmModal
        open={Boolean(deleteFile)}
        title={t('content.delete')}
        description={deleteFile?.fileName}
        confirmLabel={t('content.delete')}
        confirmColor="error"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteFile(null)}
      />
      <ConfirmModal
        open={Boolean(restoreFile)}
        title={t('content.restore')}
        description={restoreFile?.fileName}
        confirmLabel={t('content.restore')}
        confirmColor="primary"
        loading={restoreLoading}
        onConfirm={handleConfirmRestore}
        onClose={() => setRestoreFile(null)}
      />
    </Stack>
  );
};

export default ContentFilesPage;
