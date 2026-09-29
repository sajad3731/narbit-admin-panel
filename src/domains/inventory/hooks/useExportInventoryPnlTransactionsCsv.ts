import type { MappedInventoryPnlTransactionsInput } from '../mappers/inventory-pnl-transactions.mapper';

import { useMutation } from '@tanstack/react-query';

import { otcExportInventoryPnlTransactionsCsv } from '@/api/generated/api';

import { mapInventoryPnlTransactionsInput } from '../mappers/inventory-pnl-transactions.mapper';

/** The P&L rows matching the list's filters as CSV text. */
export const useExportInventoryPnlTransactionsCsv = () =>
  useMutation({
    mutationKey: ['exportInventoryPnlTransactionsCsv'],
    mutationFn: async (params: MappedInventoryPnlTransactionsInput) =>
      String(
        (await otcExportInventoryPnlTransactionsCsv(mapInventoryPnlTransactionsInput(params))) ?? ''
      ),
  });
