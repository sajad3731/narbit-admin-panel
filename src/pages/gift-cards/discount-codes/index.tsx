import type {
  GiftCardDiscountCodeOutputDTOV1,
  GiftCardDiscountCodeSortFieldType,
} from '@/api/generated/api';
import type { TableHeadCellProps, UseTableReturn } from '@/components/table';
import type { SearchConfig } from '@/utils/search';
import type { FC } from 'react';
import type { DiscountFiltersValues } from './schema';

import { CirclePlus } from 'lucide-react';
import { useDebounce } from 'minimal-shared/hooks';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { Form } from '@/components/hook-form';
import { Label } from '@/components/label';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import {
  useDeleteDiscountCode,
  useSearchDiscountCodes,
  useSetDiscountCodeStatus,
} from '@/domains/gift-cards/hooks/useDiscountCodes';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';

import { DeleteConfirm } from '../components/delete-confirm';
import { RowActions } from '../components/row-actions';
import { StatusSwitch } from '../components/status-switch';
import { getTableLoadState, staleBodySx, TableFetchingBar } from '../components/table-fetching';
import { fDateTime, toSearchParams } from '../utils';
import { CodeText, DiscountExpiry, DiscountUsage, DiscountValue } from './components/discount-bits';
import { DiscountFilters } from './components/discount-filters';
import { toDiscountListParams } from './form-mapper';
import { DISCOUNT_RANGE_FIELDS, DISCOUNT_SELECT_FIELDS, discountFiltersDefaults } from './schema';
import { discountEditPath, discountPath } from './utils';
import { GuideButton } from '../components/guide/guide-button';

// ----------------------------------------------------------------------

/** Free text goes to the one `code` param, which the API matches as "contains". */
const codeSearch: SearchConfig<'code'> = {
  fields: [{ apiKey: 'code', regex: /[\s\S]*/ }],
  minCharsToDetect: 1,
};

const RANGE_DEBOUNCE_MS = 500;

type Filters = Partial<DiscountFiltersValues> &
  Partial<Pick<UseTableReturn, 'page' | 'rowsPerPage' | 'order' | 'orderBy'>>;

/** Every discount code, newest first; a deleted one stays listed, dimmed and inert. */
const DiscountCodesPage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const table = useTable({
    defaultRowsPerPage: 25,
    defaultOrderBy: 'CREATED_AT',
    defaultOrder: 'desc',
  });

  const methods = useForm<DiscountFiltersValues>({ defaultValues: discountFiltersDefaults });
  const filters = useTableSearchParams<Filters, DiscountFiltersValues, 'code'>({
    control: methods.control,
    searchField: 'code',
    searchConfig: codeSearch,
    filterFields: [...DISCOUNT_SELECT_FIELDS],
    table,
  });

  // The from/to numbers are typed a digit at a time; they wait like the search does.
  const rangeValues = useWatch({ control: methods.control, name: [...DISCOUNT_RANGE_FIELDS] });
  const ranges = useDebounce(JSON.stringify(rangeValues), RANGE_DEBOUNCE_MS);
  useResetPageOnChange(table, [ranges]);

  const params = useMemo(() => {
    const { page, page_size, sort_field, sort_order, ...rest } = toSearchParams(filters);
    const typed = JSON.parse(ranges) as string[];
    const rangeFilters = Object.fromEntries(
      DISCOUNT_RANGE_FIELDS.map((field, index) => [field, typed[index]])
    );

    return {
      ...toDiscountListParams({ ...rest, ...rangeFilters }),
      page,
      page_size,
      sort_field: sort_field as GiftCardDiscountCodeSortFieldType | undefined,
      sort_order,
    };
  }, [filters, ranges]);

  const { data, isPending, isFetching, isPlaceholderData } = useSearchDiscountCodes(params);
  const rows = data?.items ?? [];
  const load = getTableLoadState({ isPending, isFetching, isPlaceholderData });

  const setStatus = useSetDiscountCodeStatus();
  const remove = useDeleteDiscountCode();
  const [deleting, setDeleting] = useState<GiftCardDiscountCodeOutputDTOV1 | null>(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.gift_card_discount_code_uuid);
      toast.success(t('gift-card.delete.done'));
      setDeleting(null);
    } catch {
      // the axios interceptor toasts
    }
  };

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.discount.fields.code'), id: 'CODE' },
    { label: t('gift-card.discount.fields.value'), id: 'DISCOUNT_RATE' },
    { label: t('gift-card.fields.enabled'), align: 'center', width: 88 },
    { label: t('gift-card.discount.fields.expiry'), id: 'EXPIRES_AT' },
    { label: t('gift-card.discount.fields.usage') },
    { label: t('gift-card.discount.fields.audience') },
    { label: t('gift-card.fields.created-at'), id: 'CREATED_AT' },
    { label: t('action'), align: 'center', width: 104 },
  ];

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
      >
        <Typography variant="h4">{t('gift-card.discount.title')}</Typography>
        <Stack direction="row" spacing={1}>
          <GuideButton guide="discount" />
          <Can perm={PERM.cardServiceCreateGiftCardDiscountCode}>
            <Button
              component={RouterLink}
              href={paths.giftCards.discountCodeNew}
              variant="contained"
              startIcon={<CirclePlus size={18} />}
            >
              {t('gift-card.discount.create')}
            </Button>
          </Can>
        </Stack>
      </Stack>

      <Paper>
        <Form methods={methods}>
          <DiscountFilters />
        </Form>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 1080, fontVariantNumeric: 'tabular-nums' }}
          >
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody sx={staleBodySx(load.stale)}>
              {load.showSkeleton ? (
                <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((code) => {
                    const id = code.gift_card_discount_code_uuid;
                    const deleted = code.is_deleted;

                    return (
                      <TableRow
                        key={id}
                        hover
                        onClick={() => push(discountPath(id))}
                        sx={{
                          cursor: 'pointer',
                          '& td': { borderBottomStyle: 'dashed' },
                          // Dimmed, not hidden: the record of a deleted code still reads.
                          ...(deleted && { '& td:not(:first-of-type)': { opacity: 0.48 } }),
                        }}
                      >
                        <TableCell sx={{ maxWidth: 260 }}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <CodeText code={code.code} struck={deleted} />
                            {deleted && (
                              <Label variant="soft" color="default">
                                {t('gift-card.discount.state.DELETED')}
                              </Label>
                            )}
                          </Stack>
                          <Typography
                            variant="caption"
                            component="div"
                            noWrap
                            sx={{ color: 'text.secondary' }}
                          >
                            {code.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <DiscountValue code={code} />
                        </TableCell>
                        <TableCell align="center">
                          {deleted ? (
                            '-'
                          ) : (
                            <StatusSwitch
                              status={code.status_type}
                              perm={PERM.cardServiceSetGiftCardDiscountCodeStatus}
                              disabled={setStatus.isPending && setStatus.variables?.id === id}
                              onChange={(status_type) => setStatus.mutate({ id, status_type })}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <DiscountExpiry code={code} />
                        </TableCell>
                        <TableCell>
                          <DiscountUsage code={code} />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            variant="soft"
                            color={code.audience_type === 'SPECIFIC' ? 'secondary' : 'default'}
                            className="ss02"
                            label={
                              code.audience_type === 'SPECIFIC'
                                ? t('gift-card.discount.audience-count', {
                                    count: fNumber(code.audience_count),
                                  })
                                : t('gift-card.discount.audience.ALL')
                            }
                          />
                        </TableCell>
                        <TableCell className="ss02" sx={{ whiteSpace: 'nowrap' }}>
                          {fDateTime(code.created_at)}
                        </TableCell>
                        <TableCell align="center">
                          {!deleted && (
                            <RowActions
                              editPerm={PERM.cardServiceUpdateGiftCardDiscountCode}
                              deletePerm={PERM.cardServiceDeleteGiftCardDiscountCode}
                              onEdit={() => push(discountEditPath(id))}
                              onDelete={() => setDeleting(code)}
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={data?.total_count ?? 0}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[10, 25, 50]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <DeleteConfirm
        name={deleting?.code ?? null}
        loading={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default DiscountCodesPage;
