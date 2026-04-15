import { Download } from 'lucide-react';
import { type FC, useState } from 'react';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useUsers, type UseUsers } from 'src/domains/users/hooks/useUsers';

import { UsersTable } from './components/users-table';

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
      registeredAt: '',
    },
    {
      id: '2',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      registeredAt: '',
    },
    {
      id: '3',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
      registeredAt: '',
    },
    {
      id: '4',
      status: 'ACTIVE',
      level: 'BASIC',
      fullName: 'fullName',
      mobile: '09123456789',
      nationalCode: '0123456789',
      email: 'example@gmail.com',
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
      registeredAt: '',
    },
  ],
  page: 1,
  perPage: 5,
  total: 6,
};

const Users: FC = () => {
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);

  const { data } = useUsers({ page, page_size: rowsPerPage });

  console.log('data: ', data);
  console.log('MOCK_DATA: ', MOCK_DATA);

  return (
    <Stack direction="column" width="100%" rowGap={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
        <Typography>کاربران</Typography>
        <Button variant="outlined" startIcon={<Download size={18} />}>
          دانلود جدول
        </Button>
      </Stack>
      <Paper>
        <Grid container justifyContent="space-between" p={2}>
          <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
            <TextField />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
            <TextField />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
            <TextField />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
            <TextField />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2 }}>
            <TextField />
          </Grid>
        </Grid>
        <UsersTable
          data={MOCK_DATA.rows}
          totalCount={MOCK_DATA.total}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={setRowsPerPage}
          onRowAction={(id) => console.log('Navigate to user:', id)}
        />
      </Paper>
    </Stack>
  );
};

export default Users;
