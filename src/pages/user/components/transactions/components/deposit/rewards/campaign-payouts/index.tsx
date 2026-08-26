import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData } from '@/components/table';

// ----------------------------------------------------------------------

/**
 * «جوایز کمپین» — the campaign rewards this user has received.
 *
 * The columns are the design's. There is no query behind them yet: campaign
 * payouts are searchable by beneficiary phone number but not by user UUID, and
 * they carry no campaign name, so the table stands empty until the endpoint can
 * answer both.
 */
export const CampaignPayouts: FC = () => {
  const { t } = useTranslate('common');

  const TABLE_HEAD: TableHeadCellProps[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('received-amount') },
    { label: t('user') },
    { label: t('transactions.campaign') },
    { label: t('date') },
  ];

  return (
    <Scrollbar>
      <Table sx={{ minWidth: 960 }}>
        <TableHeadCustom headCells={TABLE_HEAD} />
        <TableBody>
          <TableNoData notFound />
        </TableBody>
      </Table>
    </Scrollbar>
  );
};
