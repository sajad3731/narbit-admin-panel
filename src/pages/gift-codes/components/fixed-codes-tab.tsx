import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { GiftFixedCodeRow } from '@/types/gift-code.types';

import { useState } from 'react';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData, TablePaginationCustom, useTable } from '@/components/table';

import { GiftCodeKind } from '@/types/gift-code.types';

import { giftCodesFiltersDefaults, type GiftCodesFiltersValues } from '../schema';
import { AddUsersModal } from './modals/add-users-modal';
import { CreateGiftCodeModal } from './modals/create-gift-code-modal';
import { EditGiftCodeModal } from './modals/edit-gift-code-modal';
import { SocialCapModal } from './modals/social-cap-modal';
import { GiftCodesToolbar } from './gift-codes-toolbar';
import { FixedCodeTableRow } from './table/fixed-code-row';

/**
 * Codes everyone types in. One row per code, and the only tab that can reach
 * the shared social cap.
 */
export const FixedCodesTab: FC = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25 });

  const [filters, setFilters] = useState<GiftCodesFiltersValues>(giftCodesFiltersDefaults);
  const [createOpen, setCreateOpen] = useState(false);
  const [socialCapOpen, setSocialCapOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<GiftFixedCodeRow | null>(null);
  const [addUsersTarget, setAddUsersTarget] = useState<GiftFixedCodeRow | null>(null);

  // TODO(api): the gift-code endpoints don't exist in the OpenAPI spec yet, so
  // there is nothing to search — the table renders its empty state until a
  // `src/domains/gift` hook can fill it.
  const rows: GiftFixedCodeRow[] = [];
  const total = 0;

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('gift.code') },
    { label: t('gift.start-date') },
    { label: t('gift.end-date') },
    { label: t('gift.code-type') },
    { label: t('gift.gift-type') },
    { label: t('gift.gift-amount') },
    { label: t('users') },
    { label: t('gift.cap') },
    { label: t('gift.action') },
    { label: t('status') },
    { label: t('action') },
  ];

  return (
    <>
      <GiftCodesToolbar
        filters={filters}
        onFilters={setFilters}
        onCreate={() => setCreateOpen(true)}
        onEditSocialCap={() => setSocialCapOpen(true)}
        onExport={() => {
          // TODO(api): export once the gift-code endpoints exist.
        }}
      />

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1400 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {rows.map((row, index) => (
              <FixedCodeTableRow
                key={row.id}
                row={row}
                rowNumber={table.page * table.rowsPerPage + index + 1}
                onEdit={() => setEditTarget(row)}
                onAddUsers={() => setAddUsersTarget(row)}
              />
            ))}
            <TableNoData notFound={!rows.length} />
          </TableBody>
        </Table>
      </Scrollbar>

      <TablePaginationCustom
        page={table.page}
        count={total}
        rowsPerPage={table.rowsPerPage}
        rowsPerPageOptions={[25, 50, 100, 200]}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <CreateGiftCodeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultKind={GiftCodeKind.FIXED}
      />
      <SocialCapModal open={socialCapOpen} onClose={() => setSocialCapOpen(false)} />
      <EditGiftCodeModal open={!!editTarget} row={editTarget} onClose={() => setEditTarget(null)} />
      <AddUsersModal open={!!addUsersTarget} onClose={() => setAddUsersTarget(null)} />
    </>
  );
};
