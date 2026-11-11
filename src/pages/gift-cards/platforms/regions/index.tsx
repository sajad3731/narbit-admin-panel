import type { TableHeadCellProps } from '@/components/table';
import type { GiftCardProductOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { ChevronLeft, CirclePlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  Button,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { FlagIcon } from '@/components/flag-icon';
import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';

import { Can } from '@/auth/guard';
import {
  useBrand,
  useDeleteProduct,
  useProducts,
  useSetProductStatus,
} from '@/domains/gift-cards/hooks/useCatalogue';
import { PERM } from '@/auth/permissions.generated';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';

import { getTableLoadState, staleBodySx, TableFetchingBar } from '../../components/table-fetching';
import { DeleteConfirm } from '../../components/delete-confirm';
import { RowActions } from '../../components/row-actions';
import { StatusSwitch } from '../../components/status-switch';
import { feeRateToPercent } from '../schema';
import { RegionFormDialog } from './components/region-form-dialog';
import { GuideButton } from '../../components/guide/guide-button';

// ----------------------------------------------------------------------

/** One platform's regions: a product is a brand sold in one country and currency. */
const RegionsPage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { id: brandId = '' } = useParams();

  const { data: brand } = useBrand(brandId);
  const { data, isPending, isFetching, isPlaceholderData } = useProducts(brandId);
  const rows = data?.items ?? [];
  const load = getTableLoadState({ isPending, isFetching, isPlaceholderData });

  const setStatus = useSetProductStatus();
  const remove = useDeleteProduct();

  const [form, setForm] = useState<{ product: GiftCardProductOutputDTOV1 | null } | null>(null);
  const [deleting, setDeleting] = useState<GiftCardProductOutputDTOV1 | null>(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.gift_card_product_uuid);
      toast.success(t('gift-card.delete.done'));
      setDeleting(null);
    } catch {
      // the axios interceptor toasts
    }
  };

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.country-code') },
    { label: t('gift-card.fields.currency-code') },
    { label: t('gift-card.fields.region-warning') },
    { label: t('gift-card.fields.fee-percent'), align: 'center' },
    { label: t('gift-card.fields.enabled'), align: 'center', width: 88 },
    { label: t('action'), align: 'center', width: 120 },
    { width: 48 },
  ];

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        heading={t('gift-card.regions.title', { name: brand?.name_fa ?? '' })}
        links={[
          { name: t('gift-card.platforms.title'), href: paths.giftCards.platforms },
          { name: brand?.name_fa ?? '' },
        ]}
        action={
          <Stack direction="row" spacing={1}>
            <GuideButton guide="catalogue" initialStep="region" />
            <Can perm={PERM.cardServiceCreateGiftCardProduct}>
              <Button
                variant="contained"
                startIcon={<CirclePlus size={18} />}
                onClick={() => setForm({ product: null })}
              >
                {t('gift-card.regions.create')}
              </Button>
            </Can>
          </Stack>
        }
      />

      <Paper>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 860, fontVariantNumeric: 'tabular-nums' }}
          >
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody sx={staleBodySx(load.stale)}>
              {load.showSkeleton ? (
                <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((product) => (
                    <TableRow
                      key={product.gift_card_product_uuid}
                      hover
                      sx={{ cursor: 'pointer', '& td': { borderBottomStyle: 'dashed' } }}
                      onClick={() =>
                        push(
                          paths.giftCards.amounts
                            .replace(':id', brandId)
                            .replace(':regionId', product.gift_card_product_uuid)
                        )
                      }
                    >
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <FlagIcon code={product.country_code} />
                          <Link
                            component={RouterLink}
                            href={paths.giftCards.amounts
                              .replace(':id', brandId)
                              .replace(':regionId', product.gift_card_product_uuid)}
                            variant="subtitle2"
                            color="inherit"
                            dir="ltr"
                            translate="no"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {product.country_code}
                          </Link>
                        </Stack>
                      </TableCell>
                      <TableCell dir="ltr" sx={{ textAlign: 'start' }}>
                        {product.currency_code}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 320 }}>
                        <Typography variant="body2" noWrap>
                          {product.region_warning_fa || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" className="ss02">
                        {fNumber(feeRateToPercent(product.fee_rate))}٪
                      </TableCell>
                      <TableCell align="center">
                        <StatusSwitch
                          status={product.status_type}
                          perm={PERM.cardServiceSetGiftCardProductStatus}
                          disabled={
                            setStatus.isPending &&
                            setStatus.variables?.id === product.gift_card_product_uuid
                          }
                          onChange={(status_type) =>
                            setStatus.mutate({ id: product.gift_card_product_uuid, status_type })
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <RowActions
                          editPerm={PERM.cardServiceUpdateGiftCardProduct}
                          deletePerm={PERM.cardServiceDeleteGiftCardProduct}
                          onEdit={() => setForm({ product })}
                          onDelete={() => setDeleting(product)}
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
      </Paper>

      <RegionFormDialog
        open={!!form}
        brandId={brandId}
        product={form?.product ?? null}
        onClose={() => setForm(null)}
      />
      <DeleteConfirm
        name={deleting?.country_code ?? null}
        loading={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default RegionsPage;
