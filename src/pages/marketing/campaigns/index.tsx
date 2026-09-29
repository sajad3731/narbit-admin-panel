import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchCampaignsInput } from '@/domains/marketing/mappers/search-campaigns.mapper';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { downloadUsersTemplate } from '@/utils/ui';

import { campaignsSearchConfig } from '@/configs/search-configs';
import { useSearchCampaigns } from '@/domains/marketing/hooks/useSearchCampaigns';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import { toast } from '@/components/snackbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { CampaignsToolbar } from './components/campaigns-toolbar';
import { AddUsersModal } from './components/modals/add-users-modal';
import { CreateCampaignModal } from './components/modals/create-campaign-modal';
import { EditCampaignModal } from './components/modals/edit-campaign-modal';
import { CampaignTableRow } from './components/table/campaign-row';
import {
  campaignsFiltersDefaults,
  getCampaignsFiltersSchema,
  type CampaignsFiltersValues,
} from './schema';
import { useModalManager } from './components/modals/use-campaign-modals';
import { UserListModal } from './components/modals/user-list-modal';

/**
 * Campaigns — the reward an admin puts behind an action rather than behind a
 * code. The search endpoint returns every campaign shell, gift-code ones
 * included, so those are visible here too; they are still created and edited on
 * the gift-codes page, against their own endpoints.
 */
const CampaignsPage: FC = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25, defaultOrderBy: 'created_at' });

  const { state, open, close } = useModalManager();

  // const [createOpen, setCreateOpen] = useState(false);
  // const [editTarget, setEditTarget] = useState<MappedCampaign | null>(null);
  // const [addUsersTarget, setAddUsersTarget] = useState<MappedCampaign | null>(null);

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getCampaignsFiltersSchema(t), [t]);

  const methods = useForm<CampaignsFiltersValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: campaignsFiltersDefaults,
    mode: 'onSubmit',
  });

  const params = useTableSearchParams<MappedSearchCampaignsInput, CampaignsFiltersValues>({
    control: methods.control,
    searchField: 'name',
    searchConfig: campaignsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchCampaigns({ ...params, campaign_types: ['REFERRAL'] });
  const rows = data?.rows ?? [];

  // Same template the gift-code and manual-transfer screens hand out.
  const handleDownloadTemplate = async () => {
    try {
      await downloadUsersTemplate();
    } catch {
      toast.error(t('campaign.template-download-failed'));
    }
  };

  // Only the columns the endpoint can sort by carry an `id`, and that id is the
  // API's own `sort_field` value.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('campaign.name'), id: 'name' },
    { label: t('campaign.campaign-type') },
    { label: t('currency') },
    { label: t('gift.start-date'), id: 'started_at' },
    { label: t('gift.end-date'), id: 'ended_at' },
    { label: t('campaign.budget-cap') },
    { label: t('users') },
    { label: t('gift.action') },
    { label: t('status') },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Typography variant="h4">{t('campaign.title')}</Typography>

      <Paper>
        <Form methods={methods}>
          <CampaignsToolbar
            onDownloadTemplate={() => {
              void handleDownloadTemplate();
            }}
            onCreate={() => open('CREATE')}
          />
        </Form>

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
                    <CampaignTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onEdit={() => open('EDIT', row)}
                      onAddUsers={() => open('ADD_USER', row)}
                      onShowUsers={() => open('SHOW_USER_LIST', row)}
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
          rowsPerPageOptions={[25, 50, 100]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <CreateCampaignModal open={state.view === 'CREATE'} onClose={close} />
      <EditCampaignModal
        open={state.view === 'EDIT'}
        campaignId={state.row?.id ?? null}
        onClose={close}
      />
      <AddUsersModal
        open={state.view === 'ADD_USER'}
        campaignId={state.row?.id ?? null}
        onClose={close}
      />
      <UserListModal
        open={state.view === 'SHOW_USER_LIST'}
        campaignId={state.row?.id ?? null}
        onClose={close}
      />
    </Stack>
  );
};

export default CampaignsPage;
