import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchFeatures,
  MappedSearchFeaturesInput,
} from 'src/domains/features/mappers/search-features.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus } from 'lucide-react';
import { useDebounce } from 'minimal-shared/hooks';
import { type FC, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { featuresSearchConfig } from 'src/configs/search-configs';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form/form-provider';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { useSearchFeatures } from 'src/domains/features/hooks/useSearchFeatures';
import { cleanEmptyParams } from 'src/utils/clean-empty-params';
import { CreateFeatureModal } from './components/modal';
import { FeaturesTableRow } from './components/table/features-table-row';
import { defaultValues, type FormValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';

// ------------------------------------------------------------ //

const Features: FC = () => {
  // =============== STATES =============== //
  const [createModalStatus, setCreateModalStatus] = useState<boolean>(false);
  const [selectedModal, setSelectedModal] = useState<MappedSearchFeatures | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onSubmit',
  });

  const badges = useWatch({ control: methods.control, name: 'badges' });
  const displayTypes = useWatch({ control: methods.control, name: 'displayTypes' });
  const search = useWatch({ control: methods.control, name: 'search' });

  const debouncedSearch = useDebounce(search!, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchFeaturesInput>(
    debouncedSearch,
    featuresSearchConfig
  );

  const rawParams = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        order: table.order,
        orderBy: table.orderBy,
        displayTypes,
        badges,
        ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
      }) as MappedSearchFeaturesInput,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      displayTypes,
      badges,
      detectedSearch?.key,
      detectedSearch?.value,
    ]
  );

  const params: MappedSearchFeaturesInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useSearchFeatures(params);

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchFeatures>[] = [
    { label: t('row') },
    { label: t('feature-id'), id: 'id' },
    { label: t('feature-name'), id: 'name' },
    { label: t('description') },
    { label: t('default-status'), id: 'displayType' },
    { label: t('default-badge'), id: 'badge' },
    { label: t('parent'), id: 'parent' },
    { label: t('created-by') },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
        {/* جدول */}
        <Typography variant="h4">{t('features')}</Typography>
        <Button
          variant="outlined"
          startIcon={<CirclePlus strokeWidth={1} size={16} />}
          onClick={() => {
            setCreateModalStatus(true);
          }}
        >
          {t('create-new-feature')}
        </Button>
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
              onSort={() => table.onSort('createdAt')}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <FeaturesTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onEditAction={() => setSelectedModal(row)}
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
      <CreateFeatureModal
        open={Boolean(createModalStatus || selectedModal)}
        onClose={() => {
          setCreateModalStatus(false);
          setSelectedModal(null);
        }}
        featureId={selectedModal?.id}
      />
    </Stack>
  );
};

export default Features;
