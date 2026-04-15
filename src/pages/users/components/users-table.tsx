import type { MouseEvent, ChangeEvent } from 'react';
import type { MappedUser } from 'src/domains/users/hooks/useUsers';
import type { UserActivationStatusType } from 'src/api/generated/api';

import { useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface UsersTableProps {
  data: MappedUser[];
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  onRowAction?: (id: string) => void;
}

// ----------------------------------------------------------------------

export function UsersTable({
  data,
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onRowAction,
}: UsersTableProps) {
  const theme = useTheme();

  const handleCopyUuid = useCallback((uuid: string) => {
    navigator.clipboard.writeText(uuid);
  }, []);

  const handleChangePage = (_: MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    onPageChange(newPage);
  };

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    onRowsPerPageChange(parseInt(event.target.value, 10));
    onPageChange(0);
  };

  const columns = [
    'ردیف',
    'نام و نام خانوادگی',
    'شماره موبایل',
    'کدملی',
    'سطح کاربری',
    'وضعیت کاربر',
    'ایمیل',
    'تاریخ ثبت نام',
    'عملیات',
  ];

  return (
    <>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col} align="center">
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {data.map((row, index) => (
              <TableRow key={row.id} hover>
                {/* ردیف */}
                <TableCell align="center">
                  <Typography variant="body2">{page * rowsPerPage + index + 1}</Typography>
                </TableCell>

                {/* نام و نام خانوادگی */}
                <TableCell align="center">
                  <Typography variant="body2" noWrap>
                    {row.fullName || '-'}
                  </Typography>
                </TableCell>

                {/* شماره موبایل */}
                <TableCell align="center">
                  <Typography variant="body2" dir="ltr">
                    {row.mobile}
                  </Typography>
                </TableCell>

                {/* کدملی */}
                <TableCell align="center">
                  <Typography variant="body2" dir="ltr">
                    {row.nationalCode || '-'}
                  </Typography>
                </TableCell>

                {/* سطح کاربری */}
                <TableCell align="center">
                  <Typography variant="body2">{row.level}</Typography>
                </TableCell>

                {/* وضعیت کاربر */}
                <TableCell align="center">
                  <StatusChip status={row.status} />
                </TableCell>

                {/* ایمیل */}
                <TableCell align="center">
                  <Typography variant="body2" dir="ltr" noWrap>
                    {row.email || '-'}
                  </Typography>
                </TableCell>

                {/* تاریخ ثبت نام */}
                <TableCell align="center">
                  <Typography variant="body2">{row.registeredAt}</Typography>
                </TableCell>

                {/* عملیات */}
                <TableCell align="center">
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.5,
                    }}
                  >
                    <Tooltip title="مشاهده جزئیات">
                      <IconButton size="small" onClick={() => onRowAction?.(row.id)}>
                        {/* <Iconify icon="eva:chevron-left-fill" width={20} /> */}
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="کپی UUID">
                      <Chip
                        label="UUID"
                        size="small"
                        variant="outlined"
                        onClick={() => handleCopyUuid(row.id)}
                        onDelete={() => handleCopyUuid(row.id)}
                        deleteIcon={<Iconify icon="solar:copy-bold" width={16} />}
                        sx={{
                          borderColor: theme.vars.palette.grey[300],
                          '& .MuiChip-label': { fontSize: 12, px: 0.5 },
                          height: 28,
                        }}
                      />
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}

            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary">
                    داده‌ای یافت نشد
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage="تعداد نمایش:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} of ${count !== -1 ? count : `بیش از ${to}`}`
        }
      />
    </>
  );
}

// ----------------------------------------------------------------------

function StatusChip({ status }: { status: UserActivationStatusType }) {
  const isActive = status === 'ACTIVE';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
      <Typography
        variant="body2"
        sx={{
          color: isActive ? 'success.main' : 'error.main',
          fontWeight: 'fontWeightMedium',
        }}
      >
        {isActive ? 'فعال' : 'غیرفعال'}
      </Typography>
      {/* {status === 'active' && (
        <Iconify icon="eva:checkmark-circle-2-fill" width={18} sx={{ color: 'success.main' }} />
      )}
      {status === 'inactive' && (
        <Iconify icon="eva:close-circle-fill" width={18} sx={{ color: 'error.main' }} />
      )} */}
    </Box>
  );
}
