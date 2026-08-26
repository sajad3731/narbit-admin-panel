import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData } from '@/components/table';

// ----------------------------------------------------------------------

/**
 * «کدهای هدیه» — the gift codes this user has redeemed.
 *
 * As with the campaign rewards, there is no user-scoped query: the gift codes
 * endpoint returns the codes themselves with no redeemer on them, so the
 * design's columns wait here for an endpoint that names one.
 */
export const GiftCodes: FC = () => {
  const { t } = useTranslate('common');

  const TABLE_HEAD: TableHeadCellProps[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('received-amount') },
    { label: t('transactions.gift-code') },
    { label: t('transactions.receive-date') },
  ];

  return (
    <Scrollbar>
      <Table sx={{ minWidth: 800 }}>
        <TableHeadCustom headCells={TABLE_HEAD} />
        <TableBody>
          <TableNoData notFound />
        </TableBody>
      </Table>
    </Scrollbar>
  );
};
