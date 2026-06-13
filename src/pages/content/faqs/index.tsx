import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  FaqScopeType,
  MappedCoinFaq,
} from 'src/domains/content/faqs/mappers/search-faqs.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { useDeleteFaq } from 'src/domains/content/faqs/hooks/useDeleteFaq';
import { useFaq } from 'src/domains/content/faqs/hooks/useFaq';
import { useRestoreFaq } from 'src/domains/content/faqs/hooks/useRestoreFaq';
import { useSearchFaqs } from 'src/domains/content/faqs/hooks/useSearchFaqs';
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
import { FaqModal } from './components/modal/faq-modal';
import { SearchForm } from './components/table/search-form';
import { FaqTableRow } from './components/table/table-row';
import { filtersDefaultValues, getFiltersSchema, type FiltersFormValues } from './schema';

// ------------------------------------------------------------ //

const CoinFaqsPage: FC = () => {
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
      scope: (scope || undefined) as FaqScopeType | undefined,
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

  const { data, isFetching } = useSearchFaqs(params);
  const rows = data?.rows ?? [];

  const { data: editFaq } = useFaq(editId);
  const { data: deleteFaq } = useFaq(deleteId);
  const { data: restoreFaq } = useFaq(restoreId);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteFaq(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteId(null);
  });
  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreFaq(() => {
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

  const TABLE_HEAD: TableHeadCellProps<keyof MappedCoinFaq>[] = [
    { label: t('row') },
    { label: t('content.faq.question') },
    { label: t('content.faq.scope') },
    { label: t('content.faq.display-order') },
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
        <Typography variant="h4">{t('content.faqs')}</Typography>
      </Stack>
      <Paper>
        <Form methods={methods}>
          <SearchForm
            onCreate={() => {
              setEditId(null);
              setModalOpen(true);
            }}
          />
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
                    <FaqTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onEdit={() => {
                        setEditId(row.id);
                        setModalOpen(true);
                      }}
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
      <FaqModal
        faq={editFaq ?? null}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditId(null);
        }}
      />
      <ConfirmModal
        open={Boolean(deleteId)}
        title={t('content.delete')}
        description={deleteFaq?.question}
        confirmLabel={t('content.delete')}
        confirmColor="error"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteId(null)}
      />
      <ConfirmModal
        open={Boolean(restoreId)}
        title={t('content.restore')}
        description={restoreFaq?.question}
        confirmLabel={t('content.restore')}
        confirmColor="primary"
        loading={restoreLoading}
        onConfirm={handleConfirmRestore}
        onClose={() => setRestoreId(null)}
      />
    </Stack>
  );
};

export default CoinFaqsPage;
