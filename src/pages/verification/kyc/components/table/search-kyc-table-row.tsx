import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { FC } from 'react';

import { Copy } from 'lucide-react';

import { Button, Stack, TableCell, TableRow, Tooltip, Typography, useTheme } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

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
  isAllRequests?: boolean;
  onNationalCardClicked: () => void;
  onCommitmentClicked: () => void;
  onVerificationClicked: () => void;
};

export const SearchKycTableRow: FC<SearchKycTableRowProps> = ({
  rowNumber,
  row,
  isAllRequests,
  onNationalCardClicked,
  onCommitmentClicked,
  onVerificationClicked,
}) => {
  const theme = useTheme();
  const { t } = useTranslate('common');
  const { copy } = useCopyToClipboard();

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
          void copy(row.id);
        }}
        startIcon={<Copy size={15} color={theme.palette.info.main} />}
      >
        {t('uuid')}
      </Button>
    </Tooltip>
  );

  return (
    <TableRow hover tabIndex={-1}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* نام و نام خانوادگی */}
      <TableCell align="left">
        <UsernameLink firstName={row.first_name} lastName={row.last_name} id={row.id} tooltip />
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
          {row.national_code}
        </Typography>
      </TableCell>
      {/* تاریخ درخواست */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
      {/* عملیات */}
      {!isAllRequests ? (
        <TableCell>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-evenly',
              gap: 0.5,
            }}
          >
            {/* Both view buttons need an image to open — without one the
                dialog would come up empty, so they stay hidden. */}
            {row.nationalCardImageUrl && (
              <Button
                size="small"
                sx={{ padding: 0, fontWeight: 'medium' }}
                variant="soft"
                color="info"
                onClick={onNationalCardClicked}
              >
                {t('national-card')}
              </Button>
            )}
            {!row.isCommitmentApproved && row.commitmentImageUrl && (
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
              {row.national_card_serial_number || '-'}
            </Typography>
          </TableCell>
          {/* نوع احراز هویت سطح دو */}
          <TableCell align="left">
            {row.kyc_flow_type ? <TChip {...KycFlowTypeChipMapper[row.kyc_flow_type]} /> : '-'}
          </TableCell>
          {/* وضعیت ویدئوی احراز هویت */}
          <TableCell align="left">
            {row.kyc_video_status_type ? (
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
            {row.national_card_assess_type ? (
              <TChip {...KycAccessStatusChipMapper[row.national_card_assess_type]} />
            ) : (
              '-'
            )}
          </TableCell>
          {/* تصویر تعهدنامه */}
          <TableCell align="left">
            {row.consent_document_assess_type ? (
              <TChip {...KycAccessStatusChipMapper[row.consent_document_assess_type]} />
            ) : (
              '-'
            )}
          </TableCell>
          {/* عملیات */}
          <TableCell align="center">{uuidBtnRender()}</TableCell>
        </>
      )}
    </TableRow>
  );
};
