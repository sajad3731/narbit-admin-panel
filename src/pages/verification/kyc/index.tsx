import type { TabsOwnProps } from '@mui/material';
import type { FC } from 'react';

import {
  Box,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { KYC_TAB } from '@/domains/verification/kyc/mappers/search-kyc.mapper';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
} from '@/components/table';

import { KycStats } from './components/kyc-stats';
import { KycRejectModal } from './components/modal/reject-reason';
import { KycReviewModal } from './components/modal/review';
import { KycViewModal } from './components/modal/view';
import { SearchForm } from './components/table/search-form';
import { SearchKycTableRow } from './components/table/search-kyc-table-row';
import { useKycPage } from './use-kyc-page';

// ------------------------------------------------------------ //

const KYC: FC = () => {
  const {
    t,
    tab,
    setTab,
    isAllRequests,
    table,
    tableHead,
    methods,
    rows,
    total,
    isLoading,
    kycStats,
    statsLoading,
    modal,
    modalContent,
    isAssessing,
    openView,
    openReview,
    goToReject,
    backToReview,
    handleApprove,
    handleReject,
  } = useKycPage();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleTabChange: TabsOwnProps['onChange'] = (_, value) => setTab(value);

  return (
    <>
      <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
        <Typography variant="h4">{t('level-2-authentication-requests')}</Typography>

        {/* کارت‌های آماری */}
        <KycStats stats={kycStats} loading={statsLoading} />

        {/* تب‌ها */}
        <Box>
          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider' }}
          >
            <Tab value={KYC_TAB.NEW_REQUEST} label={t('new-request')} />
            <Tab
              value={KYC_TAB.NATIONAL_CARD_PENDING}
              label={t('national-card-pending-approval')}
            />
            <Tab value={KYC_TAB.COMMITMENT_CARD_PENDING} label={t('commitment-pending-approval')} />
            <Tab value={KYC_TAB.ALL_REQUEST} label={t('all-requests')} />
          </Tabs>
        </Box>

        {/* جدول */}
        <Paper>
          <Form methods={methods}>
            <SearchForm allRequests={isAllRequests} />
          </Form>

          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={tableHead}
                rowCount={rows.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
              />
              <TableBody>
                {isLoading ? (
                  <TableSkeleton rowCount={table.rowsPerPage} cellCount={tableHead.length} />
                ) : (
                  <>
                    {rows.map((row, index) => (
                      <SearchKycTableRow
                        key={row.id}
                        row={row}
                        rowNumber={table.page * table.rowsPerPage + index + 1}
                        isAllRequests={isAllRequests}
                        onNationalCardClicked={() => openView(row, 'nationalCard')}
                        onCommitmentClicked={() => openView(row, 'commitment')}
                        onVerificationClicked={() => openReview(row)}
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
            count={total}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Paper>
      </Stack>

      {/* مدال‌ها */}
      <KycReviewModal
        open={modal.isOpen('review')}
        row={modal.row}
        target={modal.target}
        title={modalContent.title}
        imageLabel={modalContent.imageLabel}
        imageUrl={modalContent.imageUrl}
        loading={isAssessing}
        onClose={modal.close}
        onApprove={handleApprove}
        onReject={goToReject}
      />
      <KycRejectModal
        open={modal.isOpen('reject')}
        target={modal.target}
        title={modalContent.title}
        loading={isAssessing}
        onClose={modal.close}
        onBack={backToReview}
        onSubmit={handleReject}
        slotProps={{ paper: { sx: { minWidth: { xs: 350, sm: 480 } } } }}
      />
      <KycViewModal
        open={modal.isOpen('view')}
        row={modal.row}
        title={modalContent.title}
        imageLabel={modalContent.imageLabel}
        imageUrl={modalContent.imageUrl}
        onClose={modal.close}
      />
    </>
  );
};

export default KYC;
