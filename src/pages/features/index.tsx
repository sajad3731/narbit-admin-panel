import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchFeatures,
  MappedSearchFeaturesInput,
} from '@/domains/features/mappers/search-features.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus } from 'lucide-react';
import { type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Button, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { featuresSearchConfig } from '@/configs/search-configs';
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

import { useSearchFeatures } from '@/domains/features/hooks/useSearchFeatures';
import { CreateFeatureModal } from './components/modal/create-feature';
import { FeaturesTableRow } from './components/table/features-table-row';
import { defaultValues, type FormValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CreateFeatureFlagModal } from './components/modal/create-flag';
import { useFeatureReducer } from './components/use-feature';

// ─────────────────────────────────────────────────────────────────────────────

const Features: FC = () => {
  // ── State ────────────────────────────────────────────────────────────────
  const [modalState, modalStateDispatcher] = useFeatureReducer();

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchFeaturesInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['badge_variants', 'displayTypes'],
    searchConfig: featuresSearchConfig,
    table,
  });

  // ── Data ─────────────────────────────────────────────────────────────────
  const { data, isFetching } = useSearchFeatures(params);
  const rows = data?.rows ?? [];

  // ── Table head ───────────────────────────────────────────────────────────
  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchFeatures>[] = [
    { label: t('row') },
    { label: t('feature-id') },
    { label: t('feature-name') },
    { label: t('default-status') },
    { label: t('default-badge-label') },
    { label: t('default-badge-variant') },
    { label: t('parent') },
    { label: t('created-by') },
    { label: t('action') },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <Stack
        direction="row"
        sx={{
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4">{t('features')}</Typography>
        <Can perm={PERM.createFeatureApiV1AdminFeaturesPost}>
          <Button
            variant="outlined"
            startIcon={<CirclePlus strokeWidth={1} size={16} />}
            onClick={() => modalStateDispatcher({ type: 'CREATE' })}
          >
            {t('create-new-feature')}
          </Button>
        </Can>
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
                      onRowClick={() => modalStateDispatcher({ type: 'EDIT', id: row.id })}
                      onActionBtnClick={() => modalStateDispatcher({ type: 'FLAG', id: row.id })}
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
          count={data?.total ?? 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <CreateFeatureModal
        open={modalState.mode === 'creating' || modalState.mode === 'editing'}
        onClose={() => modalStateDispatcher({ type: 'RESET' })}
        featureId={modalState.mode === 'editing' ? modalState.featureId : null}
      />
      <CreateFeatureFlagModal
        open={modalState.mode === 'flagging'}
        onClose={() => modalStateDispatcher({ type: 'RESET' })}
        id={modalState.mode === 'flagging' ? modalState.featureId : null}
      />
    </Stack>
  );
};

export default Features;
