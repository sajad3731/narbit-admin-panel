import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { RecordTradeFormValues } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChartLine } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { TradeSideType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';
import { TChip } from '@/components/translated-chip';
import { VerticalItem } from '@/components/vertical-item';
import { InventoryNeedChipMapper } from '@/constants/chips';
import { TRADE_SIDE } from '@/constants/selects';
import { useRecordTopup } from '@/domains/inventory/hooks/useRecordTopup';
import { useRecordWithdrawal } from '@/domains/inventory/hooks/useRecordWithdrawal';
import { InventoryNeed } from '@/types/inventory-movement.types';
import { signedAmountSxColor } from '@/utils/ui';

import { getRecordTradeSchema, recordTradeDefaults } from '../../schema';
import { getInventoryNeed, sideForAmount, stopLossPrice, unitOf } from '../../utils';
import { Figure } from '../stat-row';
import { useMovementPreview } from './use-movement-preview';

// ----------------------------------------------------------------------

interface RecordTradeDialogProps {
  /** The pair to settle; the dialog is open while there is one. */
  row: MappedInventoryDashboardRow | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

/**
 * Settling a pair with the market: buying stock back records a topup, selling a
 * surplus off records a withdrawal. The price is what makes it a trade — it is
 * held against the stop-loss, and the preview turns the two into the P&L.
 */
export const RecordTradeDialog: FC<RecordTradeDialogProps> = ({ row, onClose }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // Only the sides the role can record are offered.
  const sideOptions = TRADE_SIDE.filter(({ value }) =>
    can(value === TradeSideType.BUY ? PERM.otcRecordTopup : PERM.otcRecordWithdrawal)
  );

  const { mutateAsync: recordTopup, isPending: isToppingUp } = useRecordTopup();
  const { mutateAsync: recordWithdrawal, isPending: isWithdrawing } = useRecordWithdrawal();

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getRecordTradeSchema(t), [t]);

  const methods = useForm<RecordTradeFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: recordTradeDefaults,
  });

  // Start on the side that settles the pair's delta, when the role can record it.
  useEffect(() => {
    if (!row) return;

    const suggested = sideForAmount(row.delta);
    const side = sideOptions.some(({ value }) => value === suggested)
      ? suggested
      : (sideOptions[0]?.value ?? suggested);

    methods.reset({ ...recordTradeDefaults, side });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);

  const [side, amount, unitPrice] = useWatch({
    control: methods.control,
    name: ['side', 'amount', 'unit_price'],
  });

  const preview = useMovementPreview(
    row,
    side === TradeSideType.BUY ? 'topup' : 'withdrawal',
    amount,
    unitPrice
  );

  const onSubmit = methods.handleSubmit(async ({ side: tradeSide, ...values }) => {
    if (!row) return;

    const record = tradeSide === TradeSideType.BUY ? recordTopup : recordWithdrawal;

    try {
      await record({
        provider_name: row.provider_name,
        currency_type: row.currency_type,
        ...values,
      });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  const need = row ? getInventoryNeed(row) : InventoryNeed.BALANCED;
  const needColor =
    need === InventoryNeed.BALANCED ? undefined : `${InventoryNeedChipMapper[need].color}.main`;

  return (
    <Dialog
      open={!!row}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('inventory.record-trade')}</DialogTitle>

      {row && (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Stack sx={{ gap: 3, pt: 1 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 3,
                  p: 3,
                  alignItems: 'center',
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                }}
              >
                <VerticalItem
                  title={t('inventory.total-delta')}
                  text={
                    <Figure
                      value={row.delta}
                      unit={unitOf(row)}
                      color={needColor}
                      size="sm"
                      align="start"
                    />
                  }
                />
                <VerticalItem
                  title={t('inventory.stop-loss')}
                  text={<Figure value={stopLossPrice(row, side)} size="sm" align="start" />}
                />
                <TChip variant="soft" {...InventoryNeedChipMapper[need]} sx={{ height: 38 }} />
              </Box>

              <Field.Select name="side" label={t('inventory.trade-side')}>
                {sideOptions.map(({ value, label }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
              <Field.Text
                name="amount"
                type="number"
                label={t('inventory.settlement-amount', { currency: unitOf(row) })}
              />
              <Field.Text name="unit_price" type="number" label={t('inventory.trade-price')} />

              <Stack
                direction="row"
                sx={{
                  gap: 2,
                  p: 2,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                }}
              >
                <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                  <ChartLine size={24} />
                  <Typography variant="subtitle1">{t('inventory.pnl')}</Typography>
                </Stack>
                <Figure
                  value={preview?.projected_pnl}
                  color={signedAmountSxColor(preview?.projected_pnl)}
                />
              </Stack>
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" loading={isToppingUp || isWithdrawing}>
              {t('submit')}
            </Button>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
