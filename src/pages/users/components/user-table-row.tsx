import type { FC } from 'react';
import type { UserActivationStatusType } from 'src/api/generated/api';
import type { MappedSearchUsers } from 'src/domains/user/mappers/search-users.mapper';

import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { Copy, ChevronLeft } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, useTheme, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';
import { EmailVerification } from 'src/components/email-verification';
// ----------------------------------------------------------------------

dayjs.extend(jalaliday);

// ----------------------------------------------------------------------

type UserTableRowProps = {
  rowNumber: number;
  row: MappedSearchUsers;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const UserTableRow: FC<UserTableRowProps> = ({ rowNumber, row, selected, onRowAction }) => {
  const theme = useTheme();
  const { t } = useTranslate('common');

  const userStatusMapper: Record<UserActivationStatusType, React.JSX.Element> = {
    ACTIVE: <Chip label={t('user-status.active')} variant="soft" color="success" />,
    BLOCKED: <Chip label={t('user-status.blocked')} variant="soft" color="error" />,
    INACTIVE: <Chip label={t('user-status.inactive')} variant="soft" color="warning" />,
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('successfully-copied'));
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* نام و نام خانوادگی */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.fullName || '-'}
        </Typography>
      </TableCell>

      {/* شماره موبایل */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.phone.replace('+98', '0')}
        </Typography>
      </TableCell>

      {/* کدملی */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.nationalCode || '-'}
        </Typography>
      </TableCell>

      {/* سطح کاربری */}
      <TableCell align="left">
        <Typography variant="body2">{t(`kyc-level.${row.level.toLocaleLowerCase()}`)}</Typography>
      </TableCell>

      {/* وضعیت کاربر */}
      <TableCell align="left">{userStatusMapper[row.status]}</TableCell>

      {/* ایمیل */}
      <TableCell align="left">
        <EmailVerification
          email={row.email}
          emailVerification={row.emailVerification}
          typographyProps={{ variant: 'body2', dir: 'ltr', noWrap: true }}
        />
      </TableCell>

      {/* تاریخ ثبت نام */}
      <TableCell align="left">
        <Typography variant="body2">
          {row?.registeredAt && dayjs(row.registeredAt).calendar('jalali').format('YYYY/MM/DD')}
        </Typography>
      </TableCell>

      {/* عملیات */}
      <TableCell align="left">
        <Stack direction="row" alignItems="center" justifyContent="center">
          <Tooltip title={t('copy-uuid')}>
            <Chip
              variant="soft"
              color="info"
              label="UUID"
              clickable
              component="div"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleCopy(row.id);
              }}
              icon={<Copy size={15} color={theme.palette.info.main} />}
            />
          </Tooltip>
          <ChevronLeft />
        </Stack>
      </TableCell>
    </TableRow>
  );
};
