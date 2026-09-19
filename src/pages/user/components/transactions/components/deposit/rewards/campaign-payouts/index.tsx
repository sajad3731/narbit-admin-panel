import type { TableHeadCellProps } from '@/components/table';
import type { FC, ReactNode } from 'react';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData } from '@/components/table';

import { TransactionsToolbar } from '../../../transactions-toolbar';

// ----------------------------------------------------------------------

interface CampaignPayoutsProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * «جوایز کمپین» — the campaign rewards this user has received.
 *
 * The columns are the design's. There is no query behind them yet: campaign
 * payouts cannot be read by user, so the table stands empty — and takes no
 * filters — until the backend offers that endpoint.
 */
export const CampaignPayouts: FC<CampaignPayoutsProps> = ({ segments }) => {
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
    <>
      <TransactionsToolbar segments={segments} />
      <Scrollbar>
        <Table sx={{ minWidth: 960 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            <TableNoData notFound />
          </TableBody>
        </Table>
      </Scrollbar>
    </>
  );
};
