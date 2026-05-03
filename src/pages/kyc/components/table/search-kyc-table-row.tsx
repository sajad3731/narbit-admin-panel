import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { KYCRequestStatusType } from 'src/api/generated/api';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { Copy } from 'lucide-react';

import {
  Chip,
  Stack,
  Button,
  Tooltip,
  TableRow,
  useTheme,
  TableCell,
  Typography,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

dayjs.extend(jalaliday);

// ----------------------------------------------------------------------

type SearchKycTableRowProps = {
  rowNumber: number;
  row: MappedSearchKyc;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
  nationalCardStatus?: KYCRequestStatusType | null;
  commitmentStatus?: KYCRequestStatusType | null;
  isAllRequiredState?: boolean;
  onNationalCardClicked?: () => void;
  onCommitmentClicked?: () => void;
  onVerificationClicked?: () => void;
};

export const SearchKycTableRow: FC<SearchKycTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  nationalCardStatus,
  commitmentStatus,
  isAllRequiredState,
  onNationalCardClicked,
  onCommitmentClicked,
  onVerificationClicked,
}) => {
  const theme = useTheme();
  const { t } = useTranslate('common');

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('successfully-copied'));
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const documentsStatusMapper: Record<
    KYCRequestStatusType,
    { color: ChipProps['color']; label: string }
  > = {
    APPROVED: { color: 'success', label: t('kyc-document-type.approved') },
    PENDING: { color: 'warning', label: t('kyc-document-type.pending') },
    REJECTED: { color: 'error', label: t('kyc-document-type.rejected') },
    SUBMITTED: { color: 'black', label: t('kyc-document-type.submitted') },
    UNDER_REVIEW: { color: 'info', label: t('kyc-document-type.under-review') },
  };

  const uuidBtnRender = () => (
    <Tooltip title={t('copy-uuid')}>
      <Button
        size="small"
        sx={{ padding: 0, fontWeight: 'medium' }}
        variant="soft"
        color="info"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleCopy(row.id);
        }}
        startIcon={<Copy size={15} color={theme.palette.info.main} />}
      >
        UUID
      </Button>
    </Tooltip>
  );

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* نام و نام خانوادگی */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.fullName}
        </Typography>
      </TableCell>
      {/* شماره موبایل */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.phone?.replace('+98', '0')}
        </Typography>
      </TableCell>
      {/* کدملی */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.nationalCode}
        </Typography>
      </TableCell>
      {/* تاریخ درخواست */}
      <TableCell align="left">
        <Typography variant="body2">
          {row?.requestDate && dayjs(row.requestDate).calendar('jalali').format('YYYY/MM/DD')}
        </Typography>
      </TableCell>
      {/* عملیات */}
      {!isAllRequiredState ? (
        <TableCell>
          <Stack direction="row" alignItems="center" justifyContent="end" gap={0.5}>
            <Button
              size="small"
              sx={{ padding: 0, fontWeight: 'medium' }}
              variant="soft"
              color="info"
              onClick={onNationalCardClicked}
            >
              {t('national-card')}
            </Button>
            {row.commitmentStatus !== 'APPROVED' && (
              <Button
                size="small"
                sx={{ padding: 0, fontWeight: 'medium' }}
                variant="soft"
                color="info"
                onClick={onCommitmentClicked}
              >
                {t('commitment')}
              </Button>
            )}
            {uuidBtnRender()}
            <Button
              size="small"
              sx={{ padding: '0 8px' }}
              variant="contained"
              onClick={onVerificationClicked}
            >
              {t('authentication-verification')}
            </Button>
          </Stack>
        </TableCell>
      ) : (
        <>
          {/* تصویر کارت ملی */}
          <TableCell align="left">
            {nationalCardStatus ? (
              <Chip
                variant="soft"
                color={documentsStatusMapper[nationalCardStatus].color}
                label={documentsStatusMapper[nationalCardStatus].label}
              />
            ) : (
              <Chip variant="soft" color="default" label={t('unknown')} />
            )}
          </TableCell>
          {/* تصویر تعهدنامه */}
          <TableCell align="left">
            {commitmentStatus ? (
              <Chip
                variant="soft"
                color={documentsStatusMapper[commitmentStatus].color}
                label={documentsStatusMapper[commitmentStatus].label}
              />
            ) : (
              <Chip variant="soft" color="default" label={t('unknown')} />
            )}
          </TableCell>
          {/* عملیات */}
          <TableCell>{uuidBtnRender()}</TableCell>
        </>
      )}
    </TableRow>
  );
};
