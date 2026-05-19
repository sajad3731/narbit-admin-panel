import type { TabsOwnProps } from '@mui/material';
import type { TableHeadCellProps } from 'src/components/table';
import type { KYCAssessStatusType } from 'src/api/generated/api';
import type {
  MappedSearchKyc,
  MappedSearchKycInput,
} from 'src/domains/kyc/mappers/search-kyc.mapper';

import { type FC, useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BellDot, AlarmClock, SquareUser, BadgeCheck } from 'lucide-react';

import {
  Box,
  Tab,
  Grid,
  Tabs,
  Stack,
  Paper,
  Table,
  useTheme,
  TableBody,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { kycSearchConfig } from 'src/configs/search-configs';
import { useSearchKyc } from 'src/domains/kyc/hooks/useSearchKyc';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { KycViewModal } from './components/modal/view';
import { KycReviewModal } from './components/modal/review';
import { SearchForm } from './components/table/search-form';
import { useModalManager } from './components/use-modal-manager';
import { KycRejectModal } from './components/modal/reject-reason';
import { SearchKycTableRow } from './components/table/search-kyc-table-row';
import { getFormSchema, defaultValues, type FormValues } from './components/schema';

// ------------------------------------------------------------ //

interface InfoCardProps {
  icon?: React.JSX.Element;
  title: string;
  text: string;
}

const InfoCard: FC<InfoCardProps> = ({ icon, title, text }) => (
  <Paper sx={{ width: '100%', height: 88, p: { xs: 2, md: 0 } }}>
    <Stack
      sx={{ height: '100%' }}
      direction="row"
      columnGap={2}
      alignItems="center"
      justifyContent={{ xs: 'left', md: 'center' }}
    >
      {icon}
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="subtitle1">{text}</Typography>
      </Stack>
    </Stack>
  </Paper>
);

// ------------------------------------------------------------ //

type TABS_TYPE =
  | 'NEW_REQUEST'
  | 'NATIONAL_CARD_PENDING'
  | 'COMMITMENT_CARD_PENDING'
  | 'ALL_REQUEST';

const API_PARAMS_MAP: Record<
  TABS_TYPE,
  { nationalCardStatus?: KYCAssessStatusType; commitmentDocumentStatus?: KYCAssessStatusType }
> = {
  NEW_REQUEST: {
    nationalCardStatus: 'PENDING',
    commitmentDocumentStatus: 'PENDING',
  },
  NATIONAL_CARD_PENDING: {
    nationalCardStatus: 'PENDING',
  },
  COMMITMENT_CARD_PENDING: {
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
  const table = useTable();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // =============== TABLE DATA =============== //
  const isAllRequiredState = selectedTab === 'ALL_REQUEST';

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const nationalCardStatus = useWatch({ control: methods.control, name: 'nationalCardStatus' });
  const commitmentStatus = useWatch({ control: methods.control, name: 'commitmentStatus' });

  const debouncedSearch = useDebounce(search || '', 500);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(
    debouncedSearch,
    kycSearchConfig
  );

  const rawParams: MappedSearchKycInput = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
      ...(isAllRequiredState
        ? { nationalCardStatus, commitmentStatus }
        : API_PARAMS_MAP[selectedTab]),
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    }),
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      isAllRequiredState,
      nationalCardStatus,
      commitmentStatus,
      selectedTab,
      detectedSearch,
    ]
  );

  const params: MappedSearchKycInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isPending, isFetching } = useSearchKyc(params);
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchKyc>[] = isAllRequiredState
    ? [
        { label: t('row') },
        { label: t('full-name'), id: 'fullName' },
        { label: t('phone-number'), id: 'phone' },
        { label: t('national-code'), id: 'nationalCode' },
        { label: t('request-date'), id: 'requestDate' },
        { label: t('national-card-image'), id: 'nationalCardFile' },
        { label: t('commitment-image'), id: 'commitmentFile' },
        { label: t('action'), align: 'center' },
      ]
    : [
        { label: t('row') },
        { label: t('full-name'), id: 'fullName' },
        { label: t('phone-number'), id: 'phone' },
        { label: t('national-code'), id: 'nationalCode' },
        { label: t('request-date'), id: 'requestDate' },
        { label: t('action'), align: 'center' },
      ];

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  return (
    <>
      <Stack direction="column" width="100%" rowGap={3} my={3}>
        <Typography variant="h4">{t('level-2-authentication-requests')}</Typography>

        {/* کارت‌های آماری */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<AlarmClock />}
              title={t('awaiting-review')}
              text={`0 ${t('request')}`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard icon={<BellDot />} title={t('card-pending')} text={`0 ${t('request')}`} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<SquareUser />}
              title={t('card-verified-commitment-pending')}
              text={`0 ${t('request')}`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard icon={<BadgeCheck />} title={t('completed')} text={`0 ${t('request')}`} />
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
              openModal('commitmentReview', modalState.row);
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
        onClose={closeAllModals}
        data={{
          label: modalState.nationalCardReject
            ? t('reject-reason-national-card')
            : t('reject-reason-commitment'),
          ...modalState.row!,
        }}
        onConfirm={closeAllModals}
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
