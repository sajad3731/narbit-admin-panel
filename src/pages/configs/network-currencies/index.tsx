import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchNetworkCurrencyConfigsInput,
  NetworkCurrencyGroup,
} from '@/domains/configs/network-currencies/mappers/search-network-currency-configs.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Grid, Paper, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useSearchNetworkCurrencyConfigs } from '@/domains/configs/network-currencies/hooks/useSearchNetworkCurrencyConfigs';
import { filterNetworkCurrencyGroups } from '@/domains/configs/network-currencies/mappers/search-network-currency-configs.mapper';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { CreateNetworkCurrencyConfigModal } from './components/modal/create-modal';
import { EditNetworkCurrencyConfigModal } from './components/modal/edit-modal';
import { SearchForm } from './components/table/search-form';
import { NetworkCurrencyConfigsTableRow } from './components/table/table-row';
import { defaultValues, getFormSchema } from './schema';

// ------------------------------------------------------------ //

/**
 * Configs are fetched in one page and folded into one row per currency, so the
 * table can show every network a currency lives on together — a server page
 * would cut those groups in half. 100 is the endpoint's maximum page size.
 */
const PAGE_SIZE = 100;

// ------------------------------------------------------------ //

const NetworkAndCryptocurrencyConfigs: FC = () => {
  // =============== STATES =============== //
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [selectedGroup, setSelectedGroup] = useState<NetworkCurrencyGroup | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const virtualMachineType = useWatch({ control: methods.control, name: 'virtualMachineType' });

  // =============== PARAMS =============== //
  const params = useMemo<MappedSearchNetworkCurrencyConfigsInput>(
    () => ({ page: 0, rowsPerPage: PAGE_SIZE, virtual_machine_type: virtualMachineType }),
    [virtualMachineType]
  );

  // The networks panel lists every chain, so it must not see the network
  // filter. With no filter applied both queries share a key and only one
  // request goes out.
  // const networksParams = useMemo<MappedSearchNetworkCurrencyConfigsInput>(
  //   () => ({ page: 0, rowsPerPage: PAGE_SIZE }),
  //   []
  // );

  // =============== API CALLS =============== //
  const { data, isFetching } = useSearchNetworkCurrencyConfigs(params);
  // const { data: allConfigs, isFetching: networksFetching } =
  //   useSearchNetworkCurrencyConfigs(networksParams);
  const { data: currencies } = useCurrencies();

  // =============== TABLE DATA =============== //
  const groups = useMemo(
    () => filterNetworkCurrencyGroups(data?.groups ?? [], search, currencies?.metaByCode),
    [data?.groups, search, currencies]
  );

  const rows = useMemo(
    () => groups.slice(table.page * table.rowsPerPage, (table.page + 1) * table.rowsPerPage),
    [groups, table.page, table.rowsPerPage]
  );

  // A filter that shrinks the result set can leave the table on a page that no
  // longer exists — go back to the first one whenever the filters change.
  useEffect(() => {
    table.onResetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, virtualMachineType]);

  const TABLE_HEAD: TableHeadCellProps<keyof NetworkCurrencyGroup>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('network-currencies.networks') },
    { label: t('network-currencies.actions'), align: 'center' },
  ];

  // =============== RENDERS =============== //
  return (
    <Grid container spacing={3}>
      {/* <Grid size={{ xs: 12, md: 4 }}>
        <NetworksCard
          networks={allConfigs?.networks ?? []}
          loading={networksFetching}
          selected={virtualMachineType}
          onSelect={(network: VirtualMachineType) =>
            // Clicking the network that is already selected clears the filter.
            methods.setValue('virtualMachineType', virtualMachineType === network ? null : network)
          }
        />
      </Grid> */}
      <Grid
        size={{
          xs: 12,
          md: 12,
          // md: 8
        }}
      >
        <Paper>
          <Form methods={methods}>
            <SearchForm onCreate={() => setShowCreateModal(true)} />
          </Form>

          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 640 }}>
              <TableHeadCustom
                headCells={TABLE_HEAD}
                rowCount={rows.length}
                numSelected={table.selected.length}
              />
              <TableBody>
                {isFetching ? (
                  <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
                ) : (
                  <>
                    {rows.map((row, index) => (
                      <NetworkCurrencyConfigsTableRow
                        key={row.id}
                        row={row}
                        currencyMeta={currencies?.metaByCode?.[row.currencyType]}
                        rowNumber={table.page * table.rowsPerPage + index + 1}
                        onRowAction={() => setSelectedGroup(row)}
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
            count={groups.length}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Paper>
      </Grid>

      <CreateNetworkCurrencyConfigModal
        slotProps={{
          paper: {
            sx: {
              width: '90vw',
              maxWidth: 700,
            },
          },
        }}
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />

      <EditNetworkCurrencyConfigModal
        slotProps={{
          paper: {
            sx: {
              width: '90vw',
              maxWidth: 700,
            },
          },
        }}
        open={Boolean(selectedGroup)}
        group={selectedGroup}
        onClose={() => setSelectedGroup(null)}
      />
    </Grid>
  );
};

export default NetworkAndCryptocurrencyConfigs;
