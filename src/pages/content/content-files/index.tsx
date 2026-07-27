import type { FC } from 'react';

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

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';
import { TablePaginationCustom } from '@/components/table';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { LoadingSection } from '@/components/loading-section';
import { FileCard } from './components/file-card';
import { EditFileModal } from './components/modal/edit-modal';
import { UploadFileModal } from './components/modal/upload-modal';
import { useContentFilesPage } from './use-content-files-page';

// ------------------------------------------------------------ //

const ContentFilesPage: FC = () => {
  const {
    t,
    methods,
    table,
    isFetching,
    rows,
    total,
    includeDeleted,
    showUpload,
    openUpload,
    closeUpload,
    editId,
    onEdit,
    closeEdit,
    deleteFile,
    deleteLoading,
    handleConfirmDelete,
    onDelete,
    closeDelete,
    restoreFile,
    restoreLoading,
    handleConfirmRestore,
    onRestore,
    closeRestore,
  } = useContentFilesPage();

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
        <Can perm={PERM.uploadContentFileApiV1AdminContentFilesPost}>
          <Button variant="contained" onClick={openUpload}>
            {t('content.upload-file')}
          </Button>
        </Can>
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
                  onEdit={() => onEdit(file.id)}
                  onDelete={() => onDelete(file)}
                  onRestore={() => onRestore(file)}
                />
              </Grid>
            ))}
          </Grid>
        )}
        <TablePaginationCustom
          page={table.page}
          count={total}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <UploadFileModal open={showUpload} onClose={closeUpload} />
      <EditFileModal id={editId} open={Boolean(editId)} onClose={closeEdit} />
      <ConfirmDialog
        open={Boolean(deleteFile)}
        title={t('content.delete')}
        content={deleteFile?.fileName}
        action={
          <Button
            variant="contained"
            color="error"
            loading={deleteLoading}
            onClick={handleConfirmDelete}
          >
            {t('content.delete')}
          </Button>
        }
        onClose={closeDelete}
      />
      <ConfirmDialog
        open={Boolean(restoreFile)}
        title={t('content.restore')}
        content={restoreFile?.fileName}
        action={
          <Button
            variant="contained"
            color="primary"
            loading={restoreLoading}
            onClick={handleConfirmRestore}
          >
            {t('content.restore')}
          </Button>
        }
        onClose={closeRestore}
      />
    </Stack>
  );
};

export default ContentFilesPage;
