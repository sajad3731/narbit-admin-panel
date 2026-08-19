import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedGiftCodeCampaign,
  MappedSearchGiftCodeCampaignsInput,
} from '@/domains/marketing/mappers/search-gift-code-campaigns.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { searchConfig } from '@/configs/search-configs';
import { useSearchGiftCodeCampaigns } from '@/domains/marketing/hooks/useSearchGiftCodeCampaigns';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { Form } from '@/components/hook-form/form-provider';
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
  getGiftCodesFiltersSchema,
  giftCodesFiltersDefaults,
  type GiftCodesFiltersValues,
} from '../schema';
import { AddUsersModal } from './modals/add-users-modal';
import { CreateGiftCodeModal } from './modals/create-gift-code-modal';
import { EditGiftCodeModal } from './modals/edit-gift-code-modal';
import { SocialCapModal } from './modals/social-cap-modal';
import { GiftCodesToolbar } from './gift-codes-toolbar';
import { FixedCodeTableRow } from './table/fixed-code-row';

/**
 * Campaigns behind one shared code. The only tab that can reach the social cap,
 * since that ceiling exists for social codes and those are always static.
 */
export const FixedCodesTab: FC = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25, defaultOrderBy: 'createdAt' });

  const [createOpen, setCreateOpen] = useState(false);
  const [socialCapOpen, setSocialCapOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MappedGiftCodeCampaign | null>(null);
  const [addUsersTarget, setAddUsersTarget] = useState<MappedGiftCodeCampaign | null>(null);

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getGiftCodesFiltersSchema(t), [t]);

  const methods = useForm<GiftCodesFiltersValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: giftCodesFiltersDefaults,
    mode: 'onSubmit',
  });

  const searchParams = useTableSearchParams<
    MappedSearchGiftCodeCampaignsInput,
    GiftCodesFiltersValues
  >({
    control: methods.control,
    searchField: 'search',
    filterFields: ['variant_types', 'status_types'],
    searchConfig,
    table,
  });

  // The tab is the gift-code-type filter; it isn't part of the form.
  const params = useMemo(
    () => ({ ...searchParams, gift_code_types: [GiftCodeType.STATIC] }),
    [searchParams]
  );

  const { data, isFetching } = useSearchGiftCodeCampaigns(params);
  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('gift.code') },
    { label: t('gift.start-date'), id: 'startAt' },
    { label: t('gift.end-date'), id: 'endAt' },
    { label: t('gift.code-type') },
    { label: t('gift.gift-type') },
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
      <Form methods={methods}>
        <GiftCodesToolbar
          onCreate={() => setCreateOpen(true)}
          createPerm={PERM.marketingCreateStaticGiftCodeCampaign}
          onEditSocialCap={() => setSocialCapOpen(true)}
        />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1500 }}>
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
                  <FixedCodeTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onEdit={() => setEditTarget(row)}
                    onAddUsers={() => setAddUsersTarget(row)}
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
        defaultKind={GiftCodeType.STATIC}
      />
      <SocialCapModal open={socialCapOpen} onClose={() => setSocialCapOpen(false)} />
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
    </>
  );
};
