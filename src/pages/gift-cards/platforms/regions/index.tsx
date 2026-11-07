import type { TableHeadCellProps } from '@/components/table';
import type { GiftCardProductDTO } from '@/domains/gift-cards/api/types';
import type { FC } from 'react';

import { ChevronLeft, CirclePlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  Button,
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
import { GC_PERM } from '@/domains/gift-cards/permissions';
import { useTranslate } from '@/locales';
import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';

import { DeleteConfirm } from '../../components/delete-confirm';
import { RowActions } from '../../components/row-actions';
import { StatusSwitch } from '../../components/status-switch';
import { feeRateToPercent } from '../schema';
import { RegionFormDialog } from './components/region-form-dialog';

// ----------------------------------------------------------------------

/** One platform's regions: a product is a brand sold in one country and currency. */
const RegionsPage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { id: brandId = '' } = useParams();

  const { data: brand } = useBrand(brandId);
  const { data, isPending } = useProducts(brandId);
  const rows = data?.items ?? [];

  const setStatus = useSetProductStatus();
  const remove = useDeleteProduct();

  const [form, setForm] = useState<{ product: GiftCardProductDTO | null } | null>(null);
  const [deleting, setDeleting] = useState<GiftCardProductDTO | null>(null);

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
    { label: t('gift-card.fields.amounts-count'), align: 'center' },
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
          <Can perm={GC_PERM.createProduct}>
            <Button
              variant="contained"
              startIcon={<CirclePlus size={18} />}
              onClick={() => setForm({ product: null })}
            >
              {t('gift-card.regions.create')}
            </Button>
          </Can>
        }
      />

      <Paper>
        <Scrollbar>
          <Table sx={{ minWidth: 860 }}>
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody>
              {isPending ? (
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
                          <Typography variant="body2" dir="ltr">
                            {product.country_code}
                          </Typography>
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
                      <TableCell align="center" className="ss02">
                        {product.denomination_count}
                      </TableCell>
                      <TableCell align="center">
                        <StatusSwitch
                          status={product.status_type}
                          perm={GC_PERM.updateProduct}
                          disabled={setStatus.isPending}
                          onChange={(status_type) =>
                            setStatus.mutate({ id: product.gift_card_product_uuid, status_type })
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <RowActions
                          editPerm={GC_PERM.updateProduct}
                          deletePerm={GC_PERM.deleteProduct}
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
