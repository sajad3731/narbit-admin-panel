// import type { FC } from 'react';

// import { useTranslate } from 'src/locales';

// interface TransactionsProps {}

// export const Transactions: FC<TransactionsProps> = () => {
//   const { t } = useTranslate();
//   return <>{t('')}</>;
// };

// import type { FormValues } from './components/form-helper';
// import type { TableHeadCellProps } from 'src/components/table';
// import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

// import { type FC, useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { useDebounce } from 'minimal-shared/hooks';
// import { zodResolver } from '@hookform/resolvers/zod';

// import { Paper, Table, TableBody } from '@mui/material';

// import { useParams } from 'src/routes/hooks';

// import { useTranslate } from 'src/locales';
// import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';

// import { Scrollbar } from 'src/components/scrollbar';
// import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

// import { SearchForm } from './components/search-form';
// import { TradeDetailsModal } from './components/trade-modal';
// import { TradesTableRow } from './components/trades-table-row';
// import { FormSchema, defaultValues } from './components/form-helper';

// const MOCK_DATA: {
//   items: MappedUserOtcTrades[];
//   total: number;
//   page: number;
//   page_size: number;
// } = {
//   items: [
//     {
//       id: '1',
//       paymentCurrency: '142534',
//       paymentAmount: '2536346',
//       receivedCurrency: '3456346',
//       receivedAmount: '68678',
//       transactionType: 'BUY',
//       unitPrice: '1234124',
//       status: 'COMPLETED',
//       date: 'date',
//     },
//     {
//       id: '2',
//       paymentCurrency: '1568676',
//       paymentAmount: '535874',
//       receivedCurrency: '83469',
//       receivedAmount: '8944623',
//       transactionType: 'BUY',
//       unitPrice: '234234',
//       status: 'COMPLETED',
//       date: 'date2',
//     },
//   ],
//   page: 1,
//   page_size: 5,
//   total: 6,
// };

// export const Trades: FC = () => {
//   const [selectedRow, setSelectedRow] = useState<string | null>(null);

//   const { t } = useTranslate('common');

//   const { id: userId } = useParams();

//   const table = useTable();

//   const methods = useForm<FormValues>({
//     resolver: zodResolver(FormSchema),
//     defaultValues,
//   });

//   const { search, markets } = methods.watch();
//   const debouncedSearch = useDebounce(search, 500);

//   const { data } = useUserOtcTrades(
//     {
//       user_uuid: userId,
//       page: table.page,
//       page_size: table.rowsPerPage,
//       sort_column: table.orderBy,
//       sort_order: table.order,
//     },
//     {
//       query: {
//         enabled: Boolean(userId),
//       },
//     }
//   );

//   const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades | ''>[] = [
//     { label: t('row'), id: 'id' },
//     { label: t('payment-currency'), id: 'paymentCurrency' },
//     { label: t('payment-amount'), id: 'paymentAmount' },
//     { label: t('received-currency'), id: 'receivedCurrency' },
//     { label: t('received-amount'), id: 'receivedAmount' },
//     // { label: t('transaction-type'), id: 'transactionType' },
//     { label: t('unit-price'), id: 'unitPrice' },
//     { label: t('status'), id: 'status' },
//     { label: t('date'), id: 'date' },
//     { label: '', id: '' },
//   ];

//   return (
//     <>
//       <Paper
//         // TODO: need to apply "ss02" class dynamically due to cover font family changes
//         className="ss02"
//       >
//         <SearchForm />
//         <Scrollbar>
//           <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
//             <TableHeadCustom
//               order={table.order}
//               orderBy={table.orderBy}
//               headCells={TABLE_HEAD}
//               rowCount={MOCK_DATA.items.length}
//               numSelected={table.selected.length}
//               onSort={table.onSort}
//             />

//             <TableBody>
//               {MOCK_DATA.items.map((row, index) => (
//                 <TradesTableRow
//                   rowNumber={table.page * table.rowsPerPage + index + 1}
//                   key={row.id}
//                   row={row}
//                   onRowAction={() => setSelectedRow(row.id)}
//                 />
//               ))}

//               {/* <TableEmptyRows
//               height={table.dense ? 56 : 56 + 20}
//               emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
//             /> */}

//               {/* <TableNoData notFound /> */}
//             </TableBody>
//           </Table>
//         </Scrollbar>
//         <TablePaginationCustom
//           page={table.page}
//           count={MOCK_DATA.items.length}
//           rowsPerPage={table.rowsPerPage}
//           onPageChange={table.onChangePage}
//           onRowsPerPageChange={table.onChangeRowsPerPage}
//         />
//       </Paper>
//       <TradeDetailsModal open={!!selectedRow} onClose={() => setSelectedRow(null)} />
//     </>
//   );
// };
