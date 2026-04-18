import type { TableHeadCellProps } from 'src/components/table';

import { type FC } from 'react';
import { Download } from 'lucide-react';

import { Stack, Paper, Table, Button, TableBody, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useUsers, type UseUsers } from 'src/domains/users/hooks/useUsers';

import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { SearchForm } from './components/search-form';
import { UserTableRow } from './components/user-table-row';

const MOCK_DATA: UseUsers = {
  rows: [
    {
      id: '1',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'VERIFIED',
      registeredAt: '',
    },
    {
      id: '2',
      status: 'BLOCKED',
      level: 'ZEROTH',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'REJECTED',
      registeredAt: '',
    },
    {
      id: '3',
      status: 'INACTIVE',
      level: 'FIRST',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'APPROVED',
      registeredAt: '',
    },
    {
      id: '4',
      status: 'ACTIVE',
      level: 'SECOND',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'PENDING',
      registeredAt: '',
    },
    {
      id: '5',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'VERIFIED',
      registeredAt: '',
    },
    {
      id: '6',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      emailVerification: 'VERIFIED',
      registeredAt: '',
    },
  ],
  page: 1,
  perPage: 5,
  total: 6,
};

const Users: FC = () => {
  const { t } = useTranslate('common');

  const table = useTable();

  const { data } = useUsers({ page: table.page, page_size: table.rowsPerPage });

  console.log('data: ', data);

  const handleCopy = (text: string) => {
    console.log({ text });
    try {
      navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  // TODO: need to connect into API
  const downloadTableHandler = () => {
    console.log('download btn clicked');
  };

  const TABLE_HEAD: TableHeadCellProps[] = [
    { label: t('row'), id: 'row' },
    { label: t('full-name'), id: 'full-name' },
    { label: t('phone-number'), id: 'phone-number' },
    { label: t('national-code'), id: 'national-code' },
    { label: t('user-level'), id: 'user-level' },
    { label: t('account-status'), id: 'account-status' },
    { label: t('email'), id: 'email' },
    { label: t('created-at'), id: 'created-at' },
    { label: t('action'), id: 'action' },
  ];

  return (
    <Stack direction="column" width="100%" rowGap={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
        <Typography>{t('users')}</Typography>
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
        <SearchForm />
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={MOCK_DATA.rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />

            <TableBody>
              {MOCK_DATA.rows.map((row, index) => (
                <UserTableRow
                  rowNumber={table.page * table.rowsPerPage + index + 1}
                  key={row.id}
                  row={row}
                  editHref=""
                  onRowAction={() => handleCopy(row.id)}
                />
              ))}

              {/* <TableEmptyRows
            height={table.dense ? 56 : 56 + 20}
            emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
          />

          <TableNoData notFound={notFound} /> */}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={MOCK_DATA.rows.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </Stack>
  );
};

export default Users;
