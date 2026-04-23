import type { FC } from 'react';
import type { UserActivationStatusType } from 'src/api/generated/api';
import type { MappedUsers } from 'src/domains/users/mappers/users.mapper';

import { Copy, ChevronLeft } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, useTheme, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { EmailVerification } from 'src/components/email-verification';

// ----------------------------------------------------------------------

type UserTableRowProps = {
  rowNumber: number;
  row: MappedUsers;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const UserTableRow: FC<UserTableRowProps> = ({ rowNumber, row, selected, onRowAction }) => {
  const theme = useTheme();
  const { t } = useTranslate('common');

  // const menuActions = usePopover();
  // const confirmDialog = useBoolean();

  // const renderMenuActions = () => (
  //   <CustomPopover
  //     open={menuActions.open}
  //     anchorEl={menuActions.anchorEl}
  //     onClose={menuActions.onClose}
  //     slotProps={{ arrow: { placement: 'right-top' } }}
  //   >
  //     <MenuList>
  //       <li>
  //         <MenuItem component={RouterLink} href={editHref} onClick={() => menuActions.onClose()}>
  //           <Iconify icon="solar:pen-bold" />
  //           Edit
  //         </MenuItem>
  //       </li>

  //       <MenuItem
  //         onClick={() => {
  //           confirmDialog.onTrue();
  //           menuActions.onClose();
  //         }}
  //         sx={{ color: 'error.main' }}
  //       >
  //         <Iconify icon="solar:trash-bin-trash-bold" />
  //         Delete
  //       </MenuItem>
  //     </MenuList>
  //   </CustomPopover>
  // );

  // const renderConfirmDialog = () => (
  //   <ConfirmDialog
  //     open={confirmDialog.value}
  //     onClose={confirmDialog.onFalse}
  //     title="Delete"
  //     content="Are you sure want to delete?"
  //     action={
  //       <Button variant="contained" color="error" onClick={onDeleteRow}>
  //         Delete
  //       </Button>
  //     }
  //   />
  // );

  const userStatusMapper: Record<UserActivationStatusType, React.JSX.Element> = {
    ACTIVE: <Chip label={t('user-status.active')} variant="soft" color="success" />,
    BLOCKED: <Chip label={t('user-status.blocked')} variant="soft" color="error" />,
    INACTIVE: <Chip label={t('user-status.inactive')} variant="soft" color="warning" />,
  };

  const handleCopy = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* ردیف */}
      <TableCell align="center">
        <Typography variant="body2">{rowNumber}</Typography>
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
        <Typography variant="body2">{t(`kyc-level.${row.level.toLocaleLowerCase()}`)}</Typography>
      </TableCell>

      {/* وضعیت کاربر */}
      <TableCell align="center">{userStatusMapper[row.status]}</TableCell>

      {/* ایمیل */}
      <TableCell align="center">
        <EmailVerification
          email={row.email}
          emailVerification={row.emailVerification}
          typographyProps={{ variant: 'body2', dir: 'ltr', noWrap: true }}
        />
      </TableCell>

      {/* تاریخ ثبت نام */}
      <TableCell align="center">
        <Typography variant="body2">{row.registeredAt}</Typography>
      </TableCell>

      {/* عملیات */}
      <TableCell align="center">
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

    // {renderMenuActions()}
    // {renderConfirmDialog()}
  );
};
