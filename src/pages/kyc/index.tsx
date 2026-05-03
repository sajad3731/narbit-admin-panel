import type { TabsOwnProps } from '@mui/material';
import type { TableHeadCellProps } from 'src/components/table';
import type { KYCAssessStatusType } from 'src/api/generated/api';
import type {
  MappedSearchKyc,
  MappedSearchKycInput,
} from 'src/domains/kyc/mappers/search-kyc.mapper';

import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { type FC, useState, useReducer } from 'react';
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
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { KycReviewModal } from './components/modal/review';
import { SearchForm } from './components/table/search-form';
import { KycRejectModal } from './components/modal/reject-reason';
import { SearchKycTableRow } from './components/table/search-kyc-table-row';
import { FormSchema, defaultValues, type FormValues } from './components/table/schema';

// ------------------------------------------------------------ //

type ModalType =
  | 'nationalCardReview'
  | 'nationalCardReject'
  | 'commitmentReview'
  | 'commitmentReject'
  | 'nationalCardView'
  | 'commitmentView';

type ModalState = {
  [K in ModalType]: boolean;
} & { row: MappedSearchKyc | null };

type ModalAction =
  | { type: 'OPEN'; modal: ModalType; row: MappedSearchKyc | null }
  | { type: 'CLOSE'; modal: ModalType; row: MappedSearchKyc | null }
  | { type: 'CLOSE_ALL' };

const initialState: ModalState = {
  nationalCardReview: false,
  nationalCardReject: false,
  commitmentReview: false,
  commitmentReject: false,
  nationalCardView: false,
  commitmentView: false,
  row: null,
};

function modalReducer(state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case 'OPEN':
      return { ...state, [action.modal]: true };
    case 'CLOSE':
      return { ...state, [action.modal]: false };
    case 'CLOSE_ALL':
      return initialState;
    default:
      return state;
  }
}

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
  const [selectedRow, setSelectedRow] = useReducer(modalReducer, initialState);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // =============== TABLE DATA =============== //
  const isAllRequiredState = selectedTab === 'ALL_REQUEST';

  const methods = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  // const date = useWatch({ control: methods.control, name: 'date' });

  const debouncedSearch = useDebounce(search, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(
    debouncedSearch,
    kycSearchConfig
  );

  const { data } = useSearchKyc(
    cleanEmptyParams({
      ...table,
      ...API_PARAMS_MAP[selectedTab],
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    })
  );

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

  // =============== TABs =============== //
  const handleChange: TabsOwnProps['onChange'] = (event, newValue) => {
    setSelectedTab(newValue);
  };

  return (
    <>
      <Stack direction="column" width="100%" rowGap={3} my={3}>
        <Typography variant="h4">{t('level-2-authentication-requests')}</Typography>
        {/* info box */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<AlarmClock color="#71717A" size={34} strokeWidth={1.5} />}
              title={t('awaiting-review')}
              text={`0 ${t('request')}`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<BellDot color="#71717A" size={34} strokeWidth={1.5} />}
              title={t('card-pending')}
              text={`0 ${t('request')}`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<SquareUser color="#71717A" size={34} strokeWidth={1.5} />}
              title={t('card-verified-commitment-pending')}
              text={`0 ${t('request')}`}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <InfoCard
              icon={<BadgeCheck color="#71717A" size={34} strokeWidth={1.5} />}
              title={t('completed')}
              text={`0 ${t('request')}`}
            />
          </Grid>
        </Grid>
        {/* tabs */}
        <Box>
          <Tabs
            value={selectedTab}
            onChange={handleChange}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label="scrollable tabs"
            sx={{
              direction: 'ltr',
              '.MuiTabs-scrollButtons.Mui-disabled': {
                opacity: 0.3,
              },
              borderBottom: 0.5,
              borderColor: ({ palette }) => palette.action.disabled,
              marginBottom: 3,
            }}
          >
            <Tab value="NEW_REQUEST" label={t('new-request')} />
            <Tab value="NATIONAL_CARD_PENDING" label={t('national-card-pending-approval')} />
            <Tab value="COMMITMENT_CARD_PENDING" label={t('commitment-pending-approval')} />
            <Tab value="ALL_REQUEST" label={t('all-requests')} />
          </Tabs>
        </Box>
        {/* content section */}
        <Paper
          // TODO: need to apply "ss02" class dynamically due to cover font family changes
          className="ss02"
        >
          {/* table search */}
          <Form methods={methods}>
            <SearchForm allRequests={isAllRequiredState} />
          </Form>
          {/* table */}
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                rowCount={data?.rows.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
              />
              <TableBody>
                {data?.rows.map((row, index) => (
                  <SearchKycTableRow
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    key={row.id}
                    row={row}
                    nationalCardStatus={isAllRequiredState ? row.nationalCardStatus : undefined}
                    commitmentStatus={isAllRequiredState ? row.commitmentStatus : undefined}
                    isAllRequiredState={isAllRequiredState}
                    onNationalCardClicked={() => {
                      if (!row.nationalCardFile?.url) return;
                      setSelectedRow({ modal: 'nationalCardView', type: 'OPEN', row });
                    }}
                    onCommitmentClicked={() => {
                      if (!row.commitmentFile?.url) return;
                      setSelectedRow({ modal: 'commitmentView', type: 'OPEN', row });
                    }}
                    onVerificationClicked={() => {
                      switch (selectedTab) {
                        case 'NEW_REQUEST':
                          setSelectedRow({ modal: 'nationalCardReview', type: 'OPEN', row });
                          break;
                        case 'COMMITMENT_CARD_PENDING':
                          setSelectedRow({ modal: 'commitmentReview', type: 'OPEN', row });
                          break;
                        case 'NATIONAL_CARD_PENDING':
                          setSelectedRow({ modal: 'nationalCardReview', type: 'OPEN', row });
                          break;
                        default:
                          return;
                      }
                    }}
                  />
                ))}
              </TableBody>
            </Table>
          </Scrollbar>
          {/* table pagination */}
          <TablePaginationCustom
            page={table.page}
            count={data?.rows.length || 0}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Paper>
      </Stack>
      <KycReviewModal
        open={selectedRow.nationalCardReview || selectedRow.commitmentReview}
        onClose={() => setSelectedRow({ type: 'CLOSE_ALL' })}
        label={selectedRow.nationalCardReview ? t('review-national-card') : t('review-commitment')}
        fullName={selectedRow.row?.fullName}
        date={selectedRow.row?.requestDate}
        imageUrl={
          selectedRow.nationalCardReview
            ? selectedRow.row?.nationalCardFile?.url
            : selectedRow.row?.commitmentFile?.url
        }
        onConfirm={() => {
          if (selectedRow.nationalCardReview) {
            if (selectedRow.row?.commitmentStatus !== 'APPROVED') {
              setSelectedRow({ modal: 'commitmentReview', type: 'OPEN', row: selectedRow.row });
            } else {
              setSelectedRow({ type: 'CLOSE_ALL' });
            }
          } else if (selectedRow.commitmentReview) {
            setSelectedRow({ type: 'CLOSE_ALL' });
          }
        }}
        onReject={() => {
          if (selectedRow.nationalCardReview) {
            setSelectedRow({ modal: 'nationalCardReject', type: 'OPEN', row: selectedRow.row });
          } else if (selectedRow.commitmentReview) {
            setSelectedRow({ modal: 'commitmentReject', type: 'OPEN', row: selectedRow.row });
          }
        }}
      />
      <KycRejectModal
        open={selectedRow.nationalCardReject || selectedRow.commitmentReject}
        onClose={() => setSelectedRow({ type: 'CLOSE_ALL' })}
        label={selectedRow.nationalCardReject ? t('reject-national-card') : t('reject-commitment')}
        onConfirm={() => {}}
        onReject={() => {}}
      />
    </>
  );
};

export default KYC;
