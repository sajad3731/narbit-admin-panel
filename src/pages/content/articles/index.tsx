import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  ArticleScopeType,
  MappedCoinArticle,
} from 'src/domains/content/articles/mappers/search-articles.mapper';

import { toast } from 'sonner';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useCallback } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useArticle } from 'src/domains/content/articles/hooks/useArticle';
import { useDeleteArticle } from 'src/domains/content/articles/hooks/useDeleteArticle';
import { useSearchArticles } from 'src/domains/content/articles/hooks/useSearchArticles';
import { useRestoreArticle } from 'src/domains/content/articles/hooks/useRestoreArticle';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './components/table/search-form';
import { ArticleTableRow } from './components/table/table-row';
import { ConfirmModal } from './components/modal/confirm-modal';
import { getFiltersSchema, filtersDefaultValues, type FiltersFormValues } from './schema';

// ------------------------------------------------------------ //

const CoinArticlesPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const table = useTable({ defaultRowsPerPage: 20 });
  const { push } = useRouter();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [restoreId, setRestoreId] = useState<string | null>(null);

  const methods = useForm<FiltersFormValues>({
    resolver: zodResolver(getFiltersSchema(t) as any),
    defaultValues: filtersDefaultValues,
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const scope = useWatch({ control: methods.control, name: 'scope' });
  const currencyType = useWatch({ control: methods.control, name: 'currencyType' });
  const coinCategoryId = useWatch({ control: methods.control, name: 'coinCategoryId' });
  const isPublished = useWatch({ control: methods.control, name: 'isPublished' });
  const includeDeleted = useWatch({ control: methods.control, name: 'includeDeleted' });
  const debouncedSearch = useDebounce(search ?? '', 500);

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      search: debouncedSearch,
      scope: (scope || undefined) as ArticleScopeType | undefined,
      currencyType,
      coinCategoryId,
      isPublished: isPublished === '' ? undefined : isPublished === 'true',
      includeDeleted,
    }),
    [
      table.page,
      table.rowsPerPage,
      debouncedSearch,
      scope,
      currencyType,
      coinCategoryId,
      isPublished,
      includeDeleted,
    ]
  );

  const params = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useSearchArticles(params);
  const rows = data?.rows ?? [];

  const { data: deleteRow } = useArticle(deleteId);
  const { data: restoreRow } = useArticle(restoreId);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteArticle(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteId(null);
  });
  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreArticle(() => {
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

  const TABLE_HEAD: TableHeadCellProps<keyof MappedCoinArticle>[] = [
    { label: t('row') },
    { label: t('content.article.title') },
    { label: t('content.article.scope') },
    { label: t('content.article.display-order') },
    { label: t('status') },
    { label: t('action'), align: 'center' },
  ];

  return (
    <Stack direction="column" rowGap={3} my={3}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h4">{t('content.articles')}</Typography>
      </Stack>
      <Paper>
        <Form methods={methods}>
          <SearchForm onCreate={() => push(paths.content.articles.create)} />
        </Form>
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 720 }}>
            <TableHeadCustom
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <ArticleTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onEdit={() => push(paths.content.articles.edit.replace(':id', row.id))}
                      onDelete={() => setDeleteId(row.id)}
                      onRestore={() => setRestoreId(row.id)}
                    />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={data?.total || 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <ConfirmModal
        open={Boolean(deleteId)}
        title={t('content.delete')}
        description={deleteRow?.title}
        confirmLabel={t('content.delete')}
        confirmColor="error"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteId(null)}
      />
      <ConfirmModal
        open={Boolean(restoreId)}
        title={t('content.restore')}
        description={restoreRow?.title}
        confirmLabel={t('content.restore')}
        confirmColor="primary"
        loading={restoreLoading}
        onConfirm={handleConfirmRestore}
        onClose={() => setRestoreId(null)}
      />
    </Stack>
  );
};

export default CoinArticlesPage;
