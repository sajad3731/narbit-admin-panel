import type { KYCAssessStatusType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchKyc,
  MappedSearchKycInput,
} from '@/domains/verification/kyc/mappers/search-kyc.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlarmClock, BadgeCheck, BellDot, SquareUser } from 'lucide-react';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import {
  Box,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
  type TabsOwnProps,
} from '@mui/material';

import { kycSearchConfig } from '@/configs/search-configs';
import { useKycStats } from '@/domains/verification/kyc/hooks/useKycStats';
import { useSearchKyc } from '@/domains/verification/kyc/hooks/useSearchKyc';
import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { KycRejectModal } from './components/modal/reject-reason';
import { KycReviewModal } from './components/modal/review';
import { KycViewModal } from './components/modal/view';
import { defaultValues, getFormSchema, type FormValues } from './components/schema';
import { SearchForm } from './components/table/search-form';
import { SearchKycTableRow } from './components/table/search-kyc-table-row';
import { useModalManager } from './components/use-modal-manager';

// ------------------------------------------------------------ //

interface InfoCardProps {
  icon?: React.JSX.Element;
  title: string;
  text: string;
  loading?: boolean;
}

const InfoCard: FC<InfoCardProps> = ({ icon, title, text, loading }) => (
  <Paper sx={{ width: '100%', height: 88, p: { xs: 2, md: 0 } }}>
    <Stack
      direction="row"
      sx={{
        columnGap: 2,
        alignItems: 'center',
        justifyContent: { xs: 'left', md: 'center' },
        height: '100%',
      }}
    >
      {icon}
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
          }}
        >
          {title}
        </Typography>
        {loading ? (
          <Skeleton variant="text" />
        ) : (
          <Typography variant="subtitle1">{text}</Typography>
        )}
      </Stack>
    </Stack>
  </Paper>
);

// ------------------------------------------------------------ //

type TABS_TYPE =
  'NEW_REQUEST' | 'NATIONAL_CARD_PENDING' | 'COMMITMENT_CARD_PENDING' | 'ALL_REQUEST';

const API_PARAMS_MAP: Record<
  TABS_TYPE,
  { nationalCardAssessType?: KYCAssessStatusType; commitmentDocumentStatus?: KYCAssessStatusType }
> = {
  NEW_REQUEST: {
    nationalCardAssessType: 'PENDING',
    commitmentDocumentStatus: 'PENDING',
  },
  NATIONAL_CARD_PENDING: {
    nationalCardAssessType: 'PENDING',
    commitmentDocumentStatus: 'APPROVED',
  },
  COMMITMENT_CARD_PENDING: {
    nationalCardAssessType: 'APPROVED',
    commitmentDocumentStatus: 'PENDING',
  },
  ALL_REQUEST: {},
};

// ------------------------------------------------------------ //

const KYC: FC = () => {
  // =============== STATES =============== //
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('NEW_REQUEST');
  const { state: modalState, open: openModal, closeAll: closeAllModals } = useModalManager();

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // =============== FORM =============== //
  const isAllRequiredState = selectedTab === 'ALL_REQUEST';

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //
  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchKycInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: [
      'commitmentDocumentStatus',
      'nationalCardAssessType',
      'kyc_flow_type',
      'national_card_serial_number',
      'kyc_video_status_type',
    ],
    searchConfig: kycSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchKyc({ ...API_PARAMS_MAP[selectedTab], ...params });
  const { data: kycStats, isFetching: kycStatsLoading } = useKycStats();
  const rows = data?.rows ?? [];
  const isLoading = kycStatsLoading || isFetching;

  // =============== TABLE DATA =============== //
  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchKyc>[] = isAllRequiredState
    ? [
        { label: t('row') },
        { label: t('full-name') },
        { label: t('phone-number') },
        { label: t('national-code') },
        { label: t('request-date'), id: 'createdAt' },
        { label: t('national-card-serial') },
        { label: t('kyc-flow-type') },
        { label: t('kyc-video-status') },
        { label: t('national-card-image') },
        { label: t('commitment-image') },
        { label: t('action'), align: 'center' },
      ]
    : [
        { label: t('row') },
        { label: t('full-name') },
        { label: t('phone-number') },
        { label: t('national-code') },
        { label: t('request-date'), id: 'createdAt' },
        { label: t('action'), align: 'center' },
      ];

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  return (
    <>
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
          my: 3,
        }}
      >
        <Typography variant="h4">{t('level-2-authentication-requests')}</Typography>
        {/* کارت‌های آماری */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<AlarmClock />}
              title={t('awaiting-review')}
              text={`${kycStats?.request_status_type_pending || 0} ${t('request')}`}
              loading={kycStatsLoading}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<BellDot />}
              title={t('card-pending')}
              text={`${kycStats?.national_card_assess_type_pending || 0} ${t('request')}`}
              loading={kycStatsLoading}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<SquareUser />}
              title={t('card-verified-commitment-pending')}
              text={`${kycStats?.consent_document_assess_type_pending || 0} ${t('request')}`}
              loading={kycStatsLoading}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<BadgeCheck />}
              title={t('completed')}
              text={`${kycStats?.request_status_type_approved || 0}  ${t('request')}`}
              loading={kycStatsLoading}
            />
          </Grid>
        </Grid>

        {/* تب‌ها */}
        <Box>
          <Tabs
            value={selectedTab}
            onChange={handleChange}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider' }}
          >
            <Tab value="NEW_REQUEST" label={t('new-request')} />
            <Tab value="NATIONAL_CARD_PENDING" label={t('national-card-pending-approval')} />
            <Tab value="COMMITMENT_CARD_PENDING" label={t('commitment-pending-approval')} />
            <Tab value="ALL_REQUEST" label={t('all-requests')} />
          </Tabs>
        </Box>

        {/* جدول */}
        <Paper>
          <Form methods={methods}>
            <SearchForm allRequests={isAllRequiredState} />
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
                {isLoading ? (
                  <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
                ) : (
                  <>
                    {rows.map((row, index) => (
                      <SearchKycTableRow
                        key={row.id}
                        row={row}
                        rowNumber={table.page * table.rowsPerPage + index + 1}
                        nationalCardStatus={isAllRequiredState ? row.nationalCardStatus : undefined}
                        commitmentStatus={isAllRequiredState ? row.commitmentStatus : undefined}
                        isAllRequiredState={isAllRequiredState}
                        onNationalCardClicked={() =>
                          row.nationalCardFile?.url && openModal('nationalCardView', row)
                        }
                        onCommitmentClicked={() =>
                          row.commitmentFile?.url && openModal('commitmentView', row)
                        }
                        onVerificationClicked={() => {
                          if (['NEW_REQUEST', 'NATIONAL_CARD_PENDING'].includes(selectedTab))
                            openModal('nationalCardReview', row);
                          else if (selectedTab === 'COMMITMENT_CARD_PENDING')
                            openModal('commitmentReview', row);
                        }}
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
      {/* مدال‌ها */}
      <KycReviewModal
        open={modalState.nationalCardReview || modalState.commitmentReview}
        reviewType={modalState.nationalCardReview ? 'nationalCard' : 'commitment'}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardReview ? t('review-national-card') : t('review-commitment'),
          imageLabel: modalState.nationalCardReview
            ? t('national-card-image')
            : t('commitment-image'),
          imageUrl: modalState.nationalCardReview
            ? modalState.row?.nationalCardFile?.url
            : modalState.row?.commitmentFile?.url,
          ...modalState.row!,
        }}
        onConfirm={() => {
          if (modalState.nationalCardReview) {
            if (modalState.row?.commitmentStatus !== 'APPROVED')
              // National card was just approved — reflect it locally so the
              // commitment step is unblocked (the row is not refetched here).
              openModal('commitmentReview', {
                ...modalState.row!,
                nationalCardStatus: 'APPROVED',
              });
            else closeAllModals();
          } else closeAllModals();
        }}
        onReject={() => {
          if (modalState.nationalCardReview) openModal('nationalCardReject', modalState.row);
          else openModal('commitmentReject', modalState.row);
        }}
        className="ss02"
      />
      <KycRejectModal
        open={modalState.nationalCardReject || modalState.commitmentReject}
        reviewType={modalState.nationalCardReject ? 'nationalCard' : 'commitment'}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardReject
            ? t('reject-reason-national-card')
            : t('reject-reason-commitment'),
          ...modalState.row!,
        }}
        onReject={() => {
          if (modalState.nationalCardReject) openModal('nationalCardReview', modalState.row);
          else openModal('commitmentReview', modalState.row);
        }}
        slotProps={{
          paper: { sx: { minWidth: { xs: 350, sm: 480 } } },
        }}
      />
      <KycViewModal
        open={modalState.nationalCardView || modalState.commitmentView}
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardView ? t('view-national-card') : t('view-commitment'),
          imageLabel: modalState.nationalCardView
            ? t('national-card-image')
            : t('commitment-image'),
          imageUrl: modalState.nationalCardView
            ? modalState.row?.nationalCardFile?.url
            : modalState.row?.commitmentFile?.url,
          ...modalState.row!,
        }}
      />
    </>
  );
};

export default KYC;
