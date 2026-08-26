import type { TableHeadCellProps } from '@/components/table';
import type { CampaignRow } from './types';
import type { FC } from 'react';

import { useState } from 'react';

import { Button, Grid, Paper, Stack, Table, TableBody, TextField, Typography } from '@mui/material';

import { CirclePlus, Grid2X2 } from 'lucide-react';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { toast } from '@/components/snackbar';
import { TableHeadCustom, TableNoData, useTable } from '@/components/table';

import { AddUsersModal } from './components/modals/add-users-modal';
import { CampaignFormModal } from './components/modals/campaign-form-modal';
import { CampaignTableRow } from './components/table/campaign-row';

const USERS_TEMPLATE_URL = '/assets/templates/user-template.csv';

/**
 * Referral and volume campaigns — the reward an admin puts behind an action
 * rather than behind a code. The screen is the UI only: the search endpoint
 * doesn't exist yet, so the list renders its empty state and the dialogs close
 * on submit instead of sending anything.
 */
const CampaignsPage: FC = () => {
  const { t } = useTranslate('common');
  const table = useTable({ defaultRowsPerPage: 25 });

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addUsersOpen, setAddUsersOpen] = useState(false);

  const rows: CampaignRow[] = [];

  // The template lives in `public/`, so it is fetched straight from the static
  // server — no request to the API, nothing to build client-side. Pointing the
  // anchor at the static path directly leaves the save up to the browser, which
  // several of them refuse for a synthetic link; reading the file into a blob
  // first always lands as a file. Same template the gift-code screen hands out.
  const handleDownloadTemplate = async () => {
    try {
      const response = await fetch(USERS_TEMPLATE_URL);
      if (!response.ok) throw new Error(String(response.status));

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'user-template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t('campaign.template-download-failed'));
    }
  };

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('campaign.name') },
    { label: t('campaign.campaign-type') },
    { label: t('currency') },
    { label: t('gift.start-date') },
    { label: t('gift.end-date') },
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
        <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              label={t('search')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 'auto' }} sx={{ marginInlineStart: { md: 'auto' } }}>
            <Button
              variant="text"
              startIcon={<Grid2X2 size={18} />}
              onClick={() => {
                void handleDownloadTemplate();
              }}
              fullWidth
            >
              {t('campaign.users-flag-template')}
            </Button>
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 'auto' }}>
            <Button
              variant="contained"
              startIcon={<CirclePlus size={18} />}
              onClick={() => setCreateOpen(true)}
              fullWidth
            >
              {t('campaign.new-campaign')}
            </Button>
          </Grid>
        </Grid>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1400 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody>
              {rows.map((row, index) => (
                <CampaignTableRow
                  key={row.id}
                  row={row}
                  rowNumber={index + 1}
                  onEdit={() => setEditOpen(true)}
                  onAddUsers={() => setAddUsersOpen(true)}
                />
              ))}
              <TableNoData notFound={!rows.length} />
            </TableBody>
          </Table>
        </Scrollbar>
      </Paper>

      <CampaignFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <CampaignFormModal open={editOpen} mode="edit" onClose={() => setEditOpen(false)} />
      <AddUsersModal open={addUsersOpen} onClose={() => setAddUsersOpen(false)} />
    </Stack>
  );
};

export default CampaignsPage;
