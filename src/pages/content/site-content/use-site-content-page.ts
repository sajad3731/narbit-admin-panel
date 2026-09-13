import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { cleanEmptyParams } from '@/utils/params';

import { useDeleteSiteContent } from '@/domains/content/site-content/hooks/useDeleteSiteContent';
import { useRestoreSiteContent } from '@/domains/content/site-content/hooks/useRestoreSiteContent';
import { useSearchSiteContents } from '@/domains/content/site-content/hooks/useSearchSiteContents';
import { useSiteContent } from '@/domains/content/site-content/hooks/useSiteContent';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ----------------------------------------------------------------------

/**
 * Owns all state and data orchestration for the site-content page: the filter
 * form, the search query, the create/edit modal target, and the delete/restore
 * confirmation flows. The page component keeps only table-direct rendering.
 */
export const useSiteContentPage = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const table = useTable({ defaultRowsPerPage: 25 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [restoreId, setRestoreId] = useState<string | null>(null);

  const methods = useForm<FiltersFormValues>({
    resolver: zodResolver(getFiltersSchema(t) as any),
    defaultValues: filtersDefaultValues,
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const isPublished = useWatch({ control: methods.control, name: 'isPublished' });
  const includeDeleted = useWatch({ control: methods.control, name: 'includeDeleted' });
  const debouncedSearch = useDebounce(search ?? '', 500);

  useResetPageOnChange(table, [debouncedSearch, isPublished, includeDeleted]);

  const params = useMemo(
    () =>
      cleanEmptyParams({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        search: debouncedSearch,
        isPublished: isPublished === '' ? undefined : isPublished === 'true',
        includeDeleted,
      }),
    [table.page, table.rowsPerPage, debouncedSearch, isPublished, includeDeleted]
  );

  const { data, isFetching } = useSearchSiteContents(params);
  const rows = data?.rows ?? [];

  // Fetched only to label the confirm dialogs; the modal fetches edit data itself.
  const { data: deleteItem } = useSiteContent(deleteId);
  const { data: restoreItem } = useSiteContent(restoreId);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteSiteContent(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteId(null);
  });
  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreSiteContent(() => {
    toast.success(tMessages('content.restored'));
    setRestoreId(null);
  });

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteId) return;
    try {
      await deleteAsync({ id: deleteId });
    } catch {
      // interceptor toasts
    }
  }, [deleteId, deleteAsync]);

  const handleConfirmRestore = useCallback(async () => {
    if (!restoreId) return;
    try {
      await restoreAsync({ id: restoreId });
    } catch {
      // interceptor toasts
    }
  }, [restoreId, restoreAsync]);

  const openCreate = useCallback(() => {
    setEditId(null);
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((rowId: string) => {
    setEditId(rowId);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditId(null);
  }, []);

  return {
    t,
    methods,
    table,
    isFetching,
    rows,
    total: data?.total ?? 0,
    // create / edit modal
    modalOpen,
    editId,
    openCreate,
    openEdit,
    closeModal,
    // delete confirmation
    deleteOpen: Boolean(deleteId),
    deleteItem,
    deleteLoading,
    handleConfirmDelete,
    onDelete: setDeleteId,
    closeDelete: useCallback(() => setDeleteId(null), []),
    // restore confirmation
    restoreOpen: Boolean(restoreId),
    restoreItem,
    restoreLoading,
    handleConfirmRestore,
    onRestore: setRestoreId,
    closeRestore: useCallback(() => setRestoreId(null), []),
  };
};
