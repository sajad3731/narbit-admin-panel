import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type { MappedCoinDescription } from 'src/domains/content/descriptions/mappers/search-descriptions.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { cleanEmptyParams } from 'src/utils/params';

import { useDeleteDescription } from 'src/domains/content/descriptions/hooks/useDeleteDescription';
import { useDescription } from 'src/domains/content/descriptions/hooks/useDescription';
import { useRestoreDescription } from 'src/domains/content/descriptions/hooks/useRestoreDescription';
import { useSearchDescriptions } from 'src/domains/content/descriptions/hooks/useSearchDescriptions';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form/form-provider';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { ConfirmModal } from './components/modal/confirm-modal';
import { SearchForm } from './components/table/search-form';
import { DescriptionTableRow } from './components/table/table-row';
import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ------------------------------------------------------------ //

const CoinDescriptionsPage: FC = () => {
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
  const currencyType = useWatch({ control: methods.control, name: 'currencyType' });
  const isPublished = useWatch({ control: methods.control, name: 'isPublished' });
  const includeDeleted = useWatch({ control: methods.control, name: 'includeDeleted' });
  const debouncedSearch = useDebounce(search ?? '', 500);

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      search: debouncedSearch,
      currencyType,
      isPublished: isPublished === '' ? undefined : isPublished === 'true',
      includeDeleted,
    }),
    [table.page, table.rowsPerPage, debouncedSearch, currencyType, isPublished, includeDeleted]
  );

  const params = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useSearchDescriptions(params);
  const rows = data?.rows ?? [];

  const { data: deleteRow } = useDescription(deleteId);
  const { data: restoreRow } = useDescription(restoreId);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteDescription(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteId(null);
  });
  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreDescription(() => {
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

  const TABLE_HEAD: TableHeadCellProps<keyof MappedCoinDescription>[] = [
    { label: t('row') },
    { label: t('content.description.currency-type') },
    { label: t('content.description.short-intro') },
    { label: t('status') },
    { label: t('action'), align: 'center' },
  ];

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
        <Typography variant="h4">{t('content.descriptions')}</Typography>
      </Stack>
      <Paper>
        <Form methods={methods}>
          <SearchForm onCreate={() => push(paths.content.descriptions.create)} />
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
                    <DescriptionTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onEdit={() => push(paths.content.descriptions.edit.replace(':id', row.id))}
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
        description={deleteRow?.currencyType}
        confirmLabel={t('content.delete')}
        confirmColor="error"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteId(null)}
      />
      <ConfirmModal
        open={Boolean(restoreId)}
        title={t('content.restore')}
        description={restoreRow?.currencyType}
        confirmLabel={t('content.restore')}
        confirmColor="primary"
        loading={restoreLoading}
        onConfirm={handleConfirmRestore}
        onClose={() => setRestoreId(null)}
      />
    </Stack>
  );
};

export default CoinDescriptionsPage;
