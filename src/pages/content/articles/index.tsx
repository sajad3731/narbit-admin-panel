import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedCoinArticle } from '@/domains/content/articles/mappers/search-articles.mapper';

import { Button, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
} from '@/components/table';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { SearchForm } from './components/table/search-form';
import { ArticleTableRow } from './components/table/table-row';
import { useArticlesPage } from './use-articles-page';

// ------------------------------------------------------------ //

const CoinArticlesPage: FC = () => {
  const {
    t,
    methods,
    table,
    isFetching,
    rows,
    total,
    openCreate,
    openEdit,
    deleteOpen,
    deleteItem,
    deleteLoading,
    handleConfirmDelete,
    onDelete,
    closeDelete,
    restoreOpen,
    restoreItem,
    restoreLoading,
    handleConfirmRestore,
    onRestore,
    closeRestore,
  } = useArticlesPage();

  const TABLE_HEAD: TableHeadCellProps<keyof MappedCoinArticle>[] = [
    { label: t('row') },
    { label: t('content.article.title') },
    { label: t('content.article.scope') },
    { label: t('content.article.display-order') },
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
        <Typography variant="h4">{t('content.articles')}</Typography>
      </Stack>
      <Paper>
        <Form methods={methods}>
          <SearchForm onCreate={openCreate} />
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
                      onEdit={() => openEdit(row.id)}
                      onDelete={() => onDelete(row.id)}
                      onRestore={() => onRestore(row.id)}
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
          count={total}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <ConfirmDialog
        open={deleteOpen}
        title={t('content.delete')}
        content={deleteItem?.title}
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
        open={restoreOpen}
        title={t('content.restore')}
        content={restoreItem?.title}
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

export default CoinArticlesPage;
