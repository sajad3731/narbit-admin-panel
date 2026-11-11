import type { TableHeadCellProps } from '@/components/table';
import type {
  CardServiceSearchGiftCardBrandsParams,
  GiftCardBrandOutputDTOV1,
} from '@/api/generated/api';
import type { FC } from 'react';
import { getTableLoadState, staleBodySx, TableFetchingBar } from '../components/table-fetching';
import type { BrandFiltersValues } from './schema';

import { ChevronLeft, CirclePlus, Star } from 'lucide-react';
import { useState } from 'react';
import { useForm, useFormContext } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Avatar,
  Button,
  Chip,
  Grid,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { Can } from '@/auth/guard';
import { CATALOGUE_STATUSES, CATEGORIES } from '@/domains/gift-cards/constants';
import {
  useDeleteBrand,
  useSearchBrands,
  useSetBrandStatus,
} from '@/domains/gift-cards/hooks/useCatalogue';
import { PERM } from '@/auth/permissions.generated';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { DeleteConfirm } from '../components/delete-confirm';
import { RowActions } from '../components/row-actions';
import { StatusSwitch } from '../components/status-switch';
import { nameSearch, toSearchParams } from '../utils';
import { BrandFormDialog } from './components/brand-form-dialog';
import { brandFiltersDefaults } from './schema';
import { GuideButton } from '../components/guide/guide-button';

// ----------------------------------------------------------------------

const BrandFilters: FC = () => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<BrandFiltersValues>();
  const hasActiveFilters = useHasActiveFormFilters(brandFiltersDefaults);

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: 'center' }}>
      <Grid size={{ xs: 12, md: 4 }}>
        <Field.Text name="name" label={t('gift-card.fields.search')} clearable fullWidth />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <Field.MultiSelect
          name="category_types"
          label={t('gift-card.fields.category')}
          fullWidth
          clearable
          options={CATEGORIES.map((value) => ({
            value,
            label: t(`gift-card.category.${value}`),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('gift-card.fields.status')}
          fullWidth
          clearable
          options={CATALOGUE_STATUSES.map((value) => ({
            value,
            label: t(`gift-card.catalogue-status.${value}`),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 2 }}>
        <Button
          fullWidth
          size="large"
          variant="outlined"
          disabled={!hasActiveFilters}
          onClick={() => reset(brandFiltersDefaults)}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};

// ----------------------------------------------------------------------

/** Catalogue root: one row per platform (brand), drilling down to regions and amounts. */
const PlatformsPage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const table = useTable({
    defaultRowsPerPage: 25,
    defaultOrderBy: 'DISPLAY_POSITION',
    defaultOrder: 'asc',
  });

  const methods = useForm<BrandFiltersValues>({ defaultValues: brandFiltersDefaults });
  const filters = useTableSearchParams<
    CardServiceSearchGiftCardBrandsParams & Partial<typeof table>,
    BrandFiltersValues,
    'name'
  >({
    control: methods.control,
    searchField: 'name',
    searchConfig: nameSearch,
    filterFields: ['category_types', 'status_types'],
    table,
  });

  const { data, isPending, isFetching, isPlaceholderData } = useSearchBrands(
    toSearchParams(filters) as CardServiceSearchGiftCardBrandsParams
  );
  const rows = data?.items ?? [];
  const load = getTableLoadState({ isPending, isFetching, isPlaceholderData });

  const setStatus = useSetBrandStatus();
  const remove = useDeleteBrand();

  const [form, setForm] = useState<{ brand: GiftCardBrandOutputDTOV1 | null } | null>(null);
  const [deleting, setDeleting] = useState<GiftCardBrandOutputDTOV1 | null>(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.gift_card_brand_uuid);
      toast.success(t('gift-card.delete.done'));
      setDeleting(null);
    } catch {
      // the axios interceptor toasts
    }
  };

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.platform') },
    { label: t('gift-card.fields.category') },
    { label: t('gift-card.fields.position'), id: 'DISPLAY_POSITION', align: 'center' },
    { label: t('gift-card.fields.enabled'), align: 'center', width: 88 },
    { label: t('action'), align: 'center', width: 120 },
    { width: 48 },
  ];

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
      >
        <Typography variant="h4">{t('gift-card.platforms.title')}</Typography>
        <Stack direction="row" spacing={1}>
          <GuideButton guide="catalogue" />
          <Can perm={PERM.cardServiceCreateGiftCardBrand}>
            <Button
              variant="contained"
              startIcon={<CirclePlus size={18} />}
              onClick={() => setForm({ brand: null })}
            >
              {t('gift-card.platforms.create')}
            </Button>
          </Can>
        </Stack>
      </Stack>

      <Paper>
        <Form methods={methods}>
          <BrandFilters />
        </Form>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 860, fontVariantNumeric: 'tabular-nums' }}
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
                  {rows.map((brand) => (
                    <TableRow
                      key={brand.gift_card_brand_uuid}
                      hover
                      sx={{ cursor: 'pointer', '& td': { borderBottomStyle: 'dashed' } }}
                      onClick={() =>
                        push(paths.giftCards.regions.replace(':id', brand.gift_card_brand_uuid))
                      }
                    >
                      <TableCell>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                          <Avatar src={brand.logo_url ?? undefined} alt={brand.name}>
                            {brand.name.charAt(0)}
                          </Avatar>
                          <Stack>
                            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                              <Link
                                component={RouterLink}
                                href={paths.giftCards.regions.replace(
                                  ':id',
                                  brand.gift_card_brand_uuid
                                )}
                                variant="subtitle2"
                                color="inherit"
                                onClick={(event) => event.stopPropagation()}
                              >
                                {brand.name_fa}
                              </Link>
                              {brand.is_bestseller && (
                                <Chip
                                  size="small"
                                  variant="soft"
                                  color="warning"
                                  icon={<Star size={12} />}
                                  label={t('gift-card.fields.bestseller')}
                                />
                              )}
                            </Stack>
                            <Typography
                              variant="caption"
                              translate="no"
                              sx={{ color: 'text.secondary' }}
                            >
                              {brand.name}
                            </Typography>
                          </Stack>
                        </Stack>
                      </TableCell>
                      <TableCell>{t(`gift-card.category.${brand.category_type}`)}</TableCell>
                      <TableCell align="center" className="ss02">
                        {brand.display_position}
                      </TableCell>
                      <TableCell align="center">
                        <StatusSwitch
                          status={brand.status_type}
                          perm={PERM.cardServiceSetGiftCardBrandStatus}
                          disabled={
                            setStatus.isPending &&
                            setStatus.variables?.id === brand.gift_card_brand_uuid
                          }
                          onChange={(status_type) =>
                            setStatus.mutate({ id: brand.gift_card_brand_uuid, status_type })
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <RowActions
                          editPerm={PERM.cardServiceUpdateGiftCardBrand}
                          deletePerm={PERM.cardServiceDeleteGiftCardBrand}
                          onEdit={() => setForm({ brand })}
                          onDelete={() => setDeleting(brand)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <ChevronLeft size={18} aria-hidden />
                      </TableCell>
                    </TableRow>
                  ))}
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

      <BrandFormDialog open={!!form} brand={form?.brand ?? null} onClose={() => setForm(null)} />
      <DeleteConfirm
        name={deleting?.name_fa ?? null}
        loading={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default PlatformsPage;
