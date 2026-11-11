import type { TableHeadCellProps } from '@/components/table';
import type { GiftCardDenominationOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Alert, Button, Paper, Stack, Table, TableBody, TableCell, TableRow } from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';

import { Can } from '@/auth/guard';
import {
  useBrand,
  useDeleteDenomination,
  useDenominations,
  useProduct,
  useSetDenominationStatus,
} from '@/domains/gift-cards/hooks/useCatalogue';
import { PERM } from '@/auth/permissions.generated';
import { useTranslate } from '@/locales';
import { useParams } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';

import { getTableLoadState, staleBodySx, TableFetchingBar } from '../../components/table-fetching';
import { DeleteConfirm } from '../../components/delete-confirm';
import { RowActions } from '../../components/row-actions';
import { StatusSwitch } from '../../components/status-switch';
import { fUsdt } from '../../utils';
import { AmountFormDialog } from './components/amount-form-dialog';
import { GuideButton } from '../../components/guide/guide-button';

// ----------------------------------------------------------------------

/** The amounts (denominations) on sale in one region, each with its manual USDT price. */
const AmountsPage: FC = () => {
  const { t } = useTranslate('common');
  const { id: brandId = '', regionId = '' } = useParams();

  const { data: brand } = useBrand(brandId);
  const { data: product } = useProduct(regionId);
  const { data, isPending, isFetching, isPlaceholderData } = useDenominations(regionId);
  const rows = data?.items ?? [];
  const load = getTableLoadState({ isPending, isFetching, isPlaceholderData });

  const setStatus = useSetDenominationStatus();
  const remove = useDeleteDenomination();

  const [form, setForm] = useState<{ denomination: GiftCardDenominationOutputDTOV1 | null } | null>(
    null
  );
  const [deleting, setDeleting] = useState<GiftCardDenominationOutputDTOV1 | null>(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.gift_card_denomination_uuid);
      toast.success(t('gift-card.delete.done'));
      setDeleting(null);
    } catch {
      // the axios interceptor toasts
    }
  };

  const faceValue = (row: GiftCardDenominationOutputDTOV1) =>
    `${fNumber(row.face_value)} ${product?.currency_code ?? ''}`.trim();

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.face-value') },
    { label: t('gift-card.fields.price-usdt') },
    { label: t('gift-card.fields.max-quantity'), align: 'center' },
    { label: t('gift-card.fields.position'), align: 'center' },
    { label: t('gift-card.fields.enabled'), align: 'center', width: 88 },
    { label: t('action'), align: 'center', width: 120 },
  ];

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        heading={t('gift-card.amounts.title', {
          name: brand?.name_fa ?? '',
          country: product?.country_code ?? '',
        })}
        links={[
          { name: t('gift-card.platforms.title'), href: paths.giftCards.platforms },
          {
            name: brand?.name_fa ?? '',
            href: paths.giftCards.regions.replace(':id', brandId),
          },
          { name: product?.country_code ?? '' },
        ]}
        action={
          <Stack direction="row" spacing={1}>
            <GuideButton guide="catalogue" initialStep="amount" />
            <Can perm={PERM.cardServiceCreateGiftCardDenomination}>
              <Button
                variant="contained"
                startIcon={<CirclePlus size={18} />}
                onClick={() => setForm({ denomination: null })}
              >
                {t('gift-card.amounts.create')}
              </Button>
            </Can>
          </Stack>
        }
      />

      {product?.region_warning_fa && <Alert severity="info">{product.region_warning_fa}</Alert>}

      <Paper>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 720, fontVariantNumeric: 'tabular-nums' }}
          >
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody sx={staleBodySx(load.stale)}>
              {load.showSkeleton ? (
                <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row) => (
                    <TableRow
                      key={row.gift_card_denomination_uuid}
                      hover
                      sx={{ '& td': { borderBottomStyle: 'dashed' } }}
                      className="ss02"
                    >
                      <TableCell>{faceValue(row)}</TableCell>
                      <TableCell>{fUsdt(row.price_usdt)}</TableCell>
                      <TableCell align="center">{row.max_quantity_per_order}</TableCell>
                      <TableCell align="center">{row.display_position}</TableCell>
                      <TableCell align="center">
                        <StatusSwitch
                          status={row.status_type}
                          perm={PERM.cardServiceSetGiftCardDenominationStatus}
                          disabled={
                            setStatus.isPending &&
                            setStatus.variables?.id === row.gift_card_denomination_uuid
                          }
                          onChange={(status_type) =>
                            setStatus.mutate({ id: row.gift_card_denomination_uuid, status_type })
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        <RowActions
                          editPerm={PERM.cardServiceUpdateGiftCardDenomination}
                          deletePerm={PERM.cardServiceDeleteGiftCardDenomination}
                          onEdit={() => setForm({ denomination: row })}
                          onDelete={() => setDeleting(row)}
                        />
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

      <AmountFormDialog
        open={!!form}
        productId={regionId}
        currencyCode={product?.currency_code}
        denomination={form?.denomination ?? null}
        onClose={() => setForm(null)}
      />
      <DeleteConfirm
        name={deleting ? faceValue(deleting) : null}
        loading={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
};

export default AmountsPage;
