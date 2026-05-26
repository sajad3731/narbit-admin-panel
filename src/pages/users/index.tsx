import type { FormValues } from './components/schema';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchUsers,
  MappedSearchUsersInput,
} from 'src/domains/user/mappers/search-users.mapper';

import { Download } from 'lucide-react';
import { useMemo, type FC } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Paper, Table, Button, TableBody, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { usersSearchConfig } from 'src/configs/search-configs';
import { useSearchUsers } from 'src/domains/user/hooks/useSearchUsers';

import { toast } from 'src/components/snackbar';
import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './components/search-form';
import { UsersTableRow } from './components/users-table-row';
import { getFormSchema, defaultValues } from './components/schema';

const Users: FC = () => {
  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const { push } = useRouter();

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const status = useWatch({ control: methods.control, name: 'status' });
  const createdAtFrom = useWatch({ control: methods.control, name: 'createdAtFrom' });
  const level = useWatch({ control: methods.control, name: 'level' });

  const debouncedSearch = useDebounce(search || '', 500);

  const detectedSearch = useSearchDetector<keyof MappedSearchUsers>(
    debouncedSearch,
    usersSearchConfig
  );

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
      createdAtFrom,
      createdAtTo: createdAtFrom,
      status,
      level,
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      createdAtFrom,
      status,
      level,
      detectedSearch?.key,
      detectedSearch?.value,
    ]
  );

  const params: MappedSearchUsersInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useSearchUsers(params);

  // TODO: need to connect into API
  const downloadTableHandler = () => {
    toast.info(t('api-not-available'));
  };

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps[] = [
    { label: t('row') },
    { label: t('full-name'), id: 'full-name' },
    { label: t('phone-number'), id: 'phone-number' },
    { label: t('national-code'), id: 'national-code' },
    { label: t('user-level'), id: 'user-level' },
    { label: t('account-status'), id: 'account-status' },
    { label: t('email'), id: 'email' },
    { label: t('registration-date'), id: 'created-at' },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">{t('users')}</Typography>
        <Button
          variant="outlined"
          startIcon={<Download size={18} />}
          onClick={downloadTableHandler}
        >
          {t('download-table')}
        </Button>
      </Stack>
      <Paper
        // TODO: need to apply "ss02" class dynamically due to cover font family changes
        className="ss02"
      >
        <Form methods={methods}>
          <SearchForm />
        </Form>
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />

            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <UsersTableRow
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      key={row.id}
                      row={row}
                      onRowAction={() => push(paths.users.details.replace(':id', row.id))}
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
    </Stack>
  );
};

export default Users;
