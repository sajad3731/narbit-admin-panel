import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchKycInput } from 'src/domains/kyc/mappers/search-kyc.mapper';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { type FC, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { kycSearchConfig } from 'src/configs/search-configs';
import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './components/table/search-form';
import { FeaturesTableRow } from './components/table/features-table-row';
import { getFormSchema, defaultValues, type FormValues } from './components/table/schema';

// ------------------------------------------------------------ //

const Features: FC = () => {
  // =============== STATES =============== //
  const [selectedModal, setSelectedModal] = useState<MappedSearchNotificationConfigs | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable();

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onSubmit',
  });

  const tags = useWatch({ control: methods.control, name: 'tags' });
  const statuses = useWatch({ control: methods.control, name: 'statuses' });
  const types = useWatch({ control: methods.control, name: 'types' });
  const search = useWatch({ control: methods.control, name: 'search' });

  const debouncedSearch = useDebounce(search!, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(
    debouncedSearch,
    kycSearchConfig
  );

  const { data, isPending, isFetching } = useSearchFeatures(
    cleanEmptyParams({
      ...table,
      types,
      statuses,
      tags,
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    })
  );
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchNotificationConfigs>[] = [
    { label: t('row') },
    { label: t('feature-id'), id: 'feature-id' },
    { label: t('feature-name'), id: 'feature-name' },
    { label: t('description'), id: 'description' },
    { label: t('default-status'), id: 'default-status' },
    { label: t('default-tag'), id: 'default-tag' },
    { label: t('parent'), id: 'parent' },
    { label: t('created-by'), id: 'created-by' },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
        {/* جدول */}
        <Typography variant="h4">{t('features')}</Typography>
      </Stack>
      <Paper className="ss02">
        <Form methods={methods}>
          <SearchForm />
        </Form>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />
            <TableBody>
              {isLoading ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <FeaturesTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onRowAction={() => {
                        setSelectedModal(row);
                      }}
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
          count={data?.total || 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      {/* مدال‌ها */}
      {/* <CreateFeaturesModal
        open={Boolean(selectedModal)}
        onClose={() => setSelectedModal(null)}
        notificationConfigId={selectedModal?.id}
      /> */}
    </Stack>
  );
};

export default Features;
