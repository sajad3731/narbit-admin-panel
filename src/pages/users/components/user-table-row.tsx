import type { FC } from 'react';
import type { MapUser } from 'src/domains/users/mappers/users.mapper';
import type { VerificationStatusType, UserActivationStatusType } from 'src/api/generated/api';

import { useBoolean, usePopover } from 'minimal-shared/hooks';
import { Copy, Clock, BadgeCheck, ShieldCheck, AlertTriangle } from 'lucide-react';

import {
  Chip,
  Stack,
  Button,
  Tooltip,
  MenuList,
  MenuItem,
  TableRow,
  useTheme,
  TableCell,
  Typography,
} from '@mui/material';

import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

type UserTableRowProps = {
  rowNumber: number;
  row: MapUser;
  selected?: boolean;
  editHref: string;
  onSelectRow?: () => void;
  onDeleteRow?: () => void;
  onRowAction?: () => void;
};

export const UserTableRow: FC<UserTableRowProps> = ({
  rowNumber,
  row,
  selected,
  editHref,
  onRowAction,
  onDeleteRow,
}) => {
  const theme = useTheme();
  const { t } = useTranslate('common');

  const menuActions = usePopover();
  const confirmDialog = useBoolean();
  //   const quickEditForm = useBoolean();

  //   const renderQuickEditForm = () => (
  //     <UserQuickEditForm
  //       currentUser={row}
  //       open={quickEditForm.value}
  //       onClose={quickEditForm.onFalse}
  //     />
  //   );

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <li>
          <MenuItem component={RouterLink} href={editHref} onClick={() => menuActions.onClose()}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </li>

        <MenuItem
          onClick={() => {
            confirmDialog.onTrue();
            menuActions.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Delete
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content="Are you sure want to delete?"
      action={
        <Button variant="contained" color="error" onClick={onDeleteRow}>
          Delete
        </Button>
      }
    />
  );

  const emailVerificationMapper: Record<VerificationStatusType, any> = {
    APPROVED: (
      <Tooltip title={t('email-verification.approved')}>
        <ShieldCheck color={theme.palette.info.main} size={18} />
      </Tooltip>
    ),
    PENDING: (
      <Tooltip title={t('email-verification.pending')}>
        <Clock color={theme.palette.warning.main} size={18} />
      </Tooltip>
    ),
    REJECTED: (
      <Tooltip title={t('email-verification.rejected')}>
        <AlertTriangle color={theme.palette.error.main} size={18} />
      </Tooltip>
    ),
    VERIFIED: (
      <Tooltip title={t('email-verification.verified')}>
        <BadgeCheck color={theme.palette.success.main} size={18} />
      </Tooltip>
    ),
  };

  const userStatusMapper: Record<UserActivationStatusType, any> = {
    ACTIVE: <Chip label={t('user-status.active')} variant="soft" color="success" />,
    BLOCKED: <Chip label={t('user-status.blocked')} variant="soft" color="error" />,
    INACTIVE: <Chip label={t('user-status.inactive')} variant="soft" color="warning" />,
  };

  return (
    <>
      <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1}>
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
          <Stack direction="row" alignItems="center" gap={1}>
            {row.emailVerification && emailVerificationMapper[row.emailVerification]}
            <Typography variant="body2" dir="ltr" noWrap>
              {row.email || '-'}
            </Typography>
          </Stack>
        </TableCell>

        {/* تاریخ ثبت نام */}
        <TableCell align="center">
          <Typography variant="body2">{row.registeredAt}</Typography>
        </TableCell>

        {/* عملیات */}
        <TableCell align="center">
          <Tooltip title={t('copy-uuid')}>
            <Chip
              variant="soft"
              color="info"
              label="UUID"
              clickable
              component="div"
              onClick={onRowAction}
              icon={<Copy size={15} color={theme.palette.info.main} />}
            />
          </Tooltip>
        </TableCell>
      </TableRow>

      {/* {renderQuickEditForm()} */}
      {renderMenuActions()}
      {renderConfirmDialog()}
    </>
  );
};
