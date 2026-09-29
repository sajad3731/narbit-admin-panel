import type { MappedContentFile } from '@/domains/content/content-files/mappers/search-content-files.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { cleanEmptyParams } from '@/utils/params';

import { useDeleteContentFile } from '@/domains/content/content-files/hooks/useDeleteContentFile';
import { useRestoreContentFile } from '@/domains/content/content-files/hooks/useRestoreContentFile';
import { useSearchContentFiles } from '@/domains/content/content-files/hooks/useSearchContentFiles';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ----------------------------------------------------------------------

/**
 * Owns all state and data orchestration for the content-files page: the filter
 * form, the search query, the upload/edit modal targets, and the delete/restore
 * confirmation flows. The page component keeps only card-grid rendering.
 */
export const useContentFilesPage = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const table = useTable({ defaultRowsPerPage: 25 });

  const [showUpload, setShowUpload] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteFile, setDeleteFile] = useState<MappedContentFile | null>(null);
  const [restoreFile, setRestoreFile] = useState<MappedContentFile | null>(null);

  const methods = useForm<FiltersFormValues>({
    resolver: zodResolver(getFiltersSchema(t) as any),
    defaultValues: filtersDefaultValues,
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const includeDeleted = useWatch({ control: methods.control, name: 'includeDeleted' });
  const debouncedSearch = useDebounce(search ?? '', 500);

  useResetPageOnChange(table, [debouncedSearch, includeDeleted]);

  const params = useMemo(
    () =>
      cleanEmptyParams({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        mimeType: debouncedSearch,
        includeDeleted,
      }),
    [table.page, table.rowsPerPage, debouncedSearch, includeDeleted]
  );

  const { data, isFetching } = useSearchContentFiles(params);
  const rows = data?.rows ?? [];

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

  return {
    t,
    methods,
    table,
    isFetching,
    rows,
    total: data?.total ?? 0,
    includeDeleted,
    // upload / edit modal
    showUpload,
    openUpload: useCallback(() => setShowUpload(true), []),
    closeUpload: useCallback(() => setShowUpload(false), []),
    editId,
    onEdit: setEditId,
    closeEdit: useCallback(() => setEditId(null), []),
    // delete confirmation
    deleteFile,
    deleteLoading,
    handleConfirmDelete,
    onDelete: setDeleteFile,
    closeDelete: useCallback(() => setDeleteFile(null), []),
    // restore confirmation
    restoreFile,
    restoreLoading,
    handleConfirmRestore,
    onRestore: setRestoreFile,
    closeRestore: useCallback(() => setRestoreFile(null), []),
  };
};
