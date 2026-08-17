import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedGiftCodeCampaign } from '@/domains/marketing/mappers/search-gift-code-campaigns.mapper';

import { useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { useSearchGiftCodeCampaigns } from '@/domains/marketing/hooks/useSearchGiftCodeCampaigns';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { PERM } from '@/auth/permissions.generated';

import { GiftCodeType } from '@/api/generated/api';

import {
  giftCodesFiltersDefaults,
  toCampaignSearchFilters,
  type GiftCodesFiltersValues,
} from '../schema';
import { AddUsersModal } from './modals/add-users-modal';
import { CreateGiftCodeModal } from './modals/create-gift-code-modal';
import { DownloadCodesModal } from './modals/download-codes-modal';
import { EditGiftCodeModal } from './modals/edit-gift-code-modal';
import { GiftCodesToolbar } from './gift-codes-toolbar';
import { UniqueCodeTableRow } from './table/unique-code-row';

/**
 * Campaigns that generate a batch of single-use codes. A row is a whole batch,
 * so it carries a code count instead of a code, and its sheet of codes is
 * exported per row.
 */
export const UniqueCodesTab: FC = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25, defaultOrderBy: 'createdAt' });

  const [filters, setFilters] = useState<GiftCodesFiltersValues>(giftCodesFiltersDefaults);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MappedGiftCodeCampaign | null>(null);
  const [addUsersTarget, setAddUsersTarget] = useState<MappedGiftCodeCampaign | null>(null);
  const [downloadTarget, setDownloadTarget] = useState<MappedGiftCodeCampaign | null>(null);

  // Typing shouldn't fire a request per keystroke; the selects should land at once.
  const debouncedSearch = useDebounce(filters.search, 500);

  const params = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      orderBy: table.orderBy,
      order: table.order,
      ...toCampaignSearchFilters(GiftCodeType.UNIQUE, { ...filters, search: debouncedSearch }),
    }),
    [table.page, table.rowsPerPage, table.orderBy, table.order, filters, debouncedSearch]
  );

  const { data, isFetching } = useSearchGiftCodeCampaigns(params);
  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('gift.codes-count') },
    { label: t('gift.start-date'), id: 'startAt' },
    { label: t('gift.end-date'), id: 'endAt' },
    { label: t('currency') },
    { label: t('gift.gift-amount') },
    { label: t('users') },
    { label: t('gift.cap') },
    { label: t('gift.used-amount'), id: 'usedAmount' },
    { label: t('gift.action') },
    { label: t('status') },
    { label: t('action') },
  ];

  return (
    <>
      <GiftCodesToolbar
        filters={filters}
        onFilters={(next) => {
          setFilters(next);
          table.onResetPage();
        }}
        onCreate={() => setCreateOpen(true)}
        createPerm={PERM.marketingCreateUniqueGiftCodeCampaign}
      />

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1400 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            onSort={table.onSort}
          />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <UniqueCodeTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onEdit={() => setEditTarget(row)}
                    onAddUsers={() => setAddUsersTarget(row)}
                    onDownload={() => setDownloadTarget(row)}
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
        count={data?.total_count || 0}
        rowsPerPage={table.rowsPerPage}
        rowsPerPageOptions={[25, 50, 100, 200]}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <CreateGiftCodeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultKind={GiftCodeType.UNIQUE}
      />
      <EditGiftCodeModal
        open={!!editTarget}
        campaignId={editTarget?.id ?? null}
        onClose={() => setEditTarget(null)}
      />
      <AddUsersModal
        open={!!addUsersTarget}
        campaignId={addUsersTarget?.id ?? null}
        onClose={() => setAddUsersTarget(null)}
      />
      <DownloadCodesModal
        open={!!downloadTarget}
        campaign={downloadTarget}
        onClose={() => setDownloadTarget(null)}
      />
    </>
  );
};
