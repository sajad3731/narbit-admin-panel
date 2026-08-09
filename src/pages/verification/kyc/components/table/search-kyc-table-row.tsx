import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { FC } from 'react';

import { Copy } from 'lucide-react';

import { Button, Stack, TableCell, TableRow, Tooltip, Typography, useTheme } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import type { KYCAssessStatusType } from '@/api/generated/api';
import { toast } from '@/components/snackbar';
import { TChip } from '@/components/translated-chip';
import { UsernameLink } from '@/components/username-link';
import {
  KycAccessStatusChipMapper,
  KycFlowTypeChipMapper,
  KycVideoRejectionReasonChipMapper,
  KycVideoStatusChipMapper,
} from '@/constants/chips';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type SearchKycTableRowProps = {
  rowNumber: number;
  row: MappedSearchKyc;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
  nationalCardStatus?: KYCAssessStatusType | null;
  commitmentStatus?: KYCAssessStatusType | null;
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
  const { t: m } = useTranslate('messages');

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(m('common.copy-success'));
    } catch (err) {
      console.error('Failed to copy: ', err);
      toast.error(m('common.copy-failed'));
    }
  };

  const uuidBtnRender = () => (
    <Tooltip title={t('copy-uuid')}>
      <Button
        size="small"
        sx={{ padding: 0, fontWeight: 'medium', mx: 'auto' }}
        variant="soft"
        color="info"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleCopy(row.id);
        }}
        startIcon={<Copy size={15} color={theme.palette.info.main} />}
      >
        {t('uuid')}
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
        <UsernameLink firstName={row.firstName} lastName={row.lastName} id={row.id} tooltip />
      </TableCell>
      {/* شماره موبایل */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.phone}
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
        <Typography variant="body2">{toJalali(row?.createdAt)}</Typography>
      </TableCell>
      {/* عملیات */}
      {!isAllRequiredState ? (
        <TableCell>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-evenly',
              gap: 0.5,
            }}
          >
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
            <Can anyOf={[PERM.userAssessNationalCard, PERM.userAssessConsentDocument]}>
              <Button
                size="small"
                sx={{ padding: '0 8px' }}
                variant="contained"
                onClick={onVerificationClicked}
              >
                {t('authentication-verification')}
              </Button>
            </Can>
          </Stack>
        </TableCell>
      ) : (
        <>
          {/* سریال کارت ملی */}
          <TableCell align="left">
            <Typography variant="body2" dir="ltr">
              {row?.national_card_serial_number || '-'}
            </Typography>
          </TableCell>
          {/* نوع احراز هویت سطح دو */}
          <TableCell align="left">
            {row?.kyc_flow_type ? <TChip {...KycFlowTypeChipMapper[row.kyc_flow_type]} /> : '-'}
          </TableCell>
          {/* وضعیت ویدئوی احراز هویت */}
          <TableCell align="left">
            {row?.kyc_video_status_type ? (
              <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                <TChip {...KycVideoStatusChipMapper[row.kyc_video_status_type]} />
                {/* The reason is what makes a rejection actionable, so it rides
                    along with the status instead of hiding in the detail modal. */}
                {row.kyc_video_status_type === 'REJECTED' &&
                  row.kyc_video_rejection_reason_type && (
                    <TChip
                      {...KycVideoRejectionReasonChipMapper[row.kyc_video_rejection_reason_type]}
                      variant="outlined"
                      size="small"
                    />
                  )}
              </Stack>
            ) : (
              '-'
            )}
          </TableCell>
          {/* تصویر کارت ملی */}
          <TableCell align="left">
            {nationalCardStatus ? (
              <TChip {...KycAccessStatusChipMapper[nationalCardStatus]} />
            ) : (
              '-'
            )}
          </TableCell>
          {/* تصویر تعهدنامه */}
          <TableCell align="left">
            {commitmentStatus ? <TChip {...KycAccessStatusChipMapper[commitmentStatus]} /> : '-'}
          </TableCell>
          {/* عملیات */}
          <TableCell align="center">{uuidBtnRender()}</TableCell>
        </>
      )}
    </TableRow>
  );
};
