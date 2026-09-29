import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { cleanEmptyParams } from '@/utils/params';

import { useCategory } from '@/domains/content/categories/hooks/useCategory';
import { useDeleteCategory } from '@/domains/content/categories/hooks/useDeleteCategory';
import { useRestoreCategory } from '@/domains/content/categories/hooks/useRestoreCategory';
import { useSearchCategories } from '@/domains/content/categories/hooks/useSearchCategories';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ----------------------------------------------------------------------

/**
 * Owns all state and data orchestration for the categories page: the filter
 * form, the search query, and the delete/restore confirmation flows. The page
 * component keeps only table-direct rendering.
 */
export const useCategoriesPage = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const table = useTable({ defaultRowsPerPage: 25 });
  const { push } = useRouter();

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

  const { data, isFetching } = useSearchCategories(params);
  const rows = data?.rows ?? [];

  // Fetched only to label the confirm dialogs.
  const { data: deleteItem } = useCategory(deleteId);
  const { data: restoreItem } = useCategory(restoreId);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteCategory(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteId(null);
  });
  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreCategory(() => {
    toast.success(tMessages('content.restored'));
    setRestoreId(null);
  });

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteId) return;
    try {
      await deleteAsync({ id: deleteId });
    } catch {
      // interceptor handles toast
    }
  }, [deleteId, deleteAsync]);

  const handleConfirmRestore = useCallback(async () => {
    if (!restoreId) return;
    try {
      await restoreAsync({ id: restoreId });
    } catch {
      // interceptor handles toast
    }
  }, [restoreId, restoreAsync]);

  const openCreate = useCallback(() => push(paths.content.categories.create), [push]);
  const openEdit = useCallback(
    (rowId: string) => push(paths.content.categories.edit.replace(':id', rowId)),
    [push]
  );

  return {
    t,
    methods,
    table,
    isFetching,
    rows,
    total: data?.total ?? 0,
    openCreate,
    openEdit,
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
