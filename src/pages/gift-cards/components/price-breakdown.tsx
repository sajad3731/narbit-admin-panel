import type { CardServiceQueueItemOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { Info, TicketPercent } from 'lucide-react';

import { Box, Divider, IconButton, Stack, Tooltip, Typography } from '@mui/material';

import { hasDiscount, hasTax } from '@/domains/gift-cards/utils/order-rules';
import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { fUsdt } from '../utils';

// ----------------------------------------------------------------------

type Row = Pick<
  CardServiceQueueItemOutputDTOV1,
  | 'quantity'
  | 'unit_price_usdt'
  | 'fee_usdt'
  | 'tax_usdt'
  | 'discount_usdt'
  | 'discount_code'
  | 'total_usdt'
>;

/**
 * An order's total in a table, with what it is made of one step away: the cards, the
 * fee, the tax on the fee and any discount. Every figure is the API's own; nothing is
 * added up here. The info button carries the breakdown so the row itself still opens
 * the order on a click, and the breakdown is reachable by keyboard and by tap.
 */
export const PriceBreakdown: FC<{ row: Row }> = ({ row }) => {
  const { t } = useTranslate('common');

  const lines = [
    {
      label: t('gift-card.fields.subtotal'),
      value: `${fNumber(row.quantity)} × ${fUsdt(row.unit_price_usdt)}`,
    },
    { label: t('gift-card.fields.fee'), value: fUsdt(row.fee_usdt) },
    ...(hasTax(row) ? [{ label: t('gift-card.fields.tax'), value: fUsdt(row.tax_usdt) }] : []),
    ...(hasDiscount(row)
      ? [
          {
            label: t('gift-card.discount.fields.discount'),
            value: `− ${fUsdt(row.discount_usdt)}`,
          },
        ]
      : []),
  ];

  return (
    <Box className="ss02">
      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
        <span>{fUsdt(row.total_usdt)}</span>
        <Tooltip
          describeChild
          enterTouchDelay={0}
          leaveTouchDelay={4000}
          title={
            <Stack spacing={0.5} sx={{ minWidth: 200, py: 0.5 }} className="ss02">
              {lines.map((line) => (
                <Stack
                  key={line.label}
                  direction="row"
                  spacing={2}
                  sx={{ justifyContent: 'space-between' }}
                >
                  <Typography variant="caption">{line.label}</Typography>
                  <Typography variant="caption" dir="ltr">
                    {line.value}
                  </Typography>
                </Stack>
              ))}
              <Divider sx={{ borderColor: 'currentColor', opacity: 0.24 }} />
              <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {t('gift-card.fields.total')}
                </Typography>
                <Typography variant="caption" dir="ltr" sx={{ fontWeight: 600 }}>
                  {fUsdt(row.total_usdt)}
                </Typography>
              </Stack>
            </Stack>
          }
        >
          <IconButton
            size="small"
            aria-label={t('gift-card.fields.price-breakdown')}
            onClick={(event) => event.stopPropagation()}
            sx={{ color: 'text.disabled' }}
          >
            <Info size={14} />
          </IconButton>
        </Tooltip>
      </Stack>

      {row.discount_code && (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ alignItems: 'center', color: 'text.secondary', width: 'fit-content' }}
        >
          <TicketPercent size={12} aria-hidden />
          <Typography
            variant="caption"
            dir="ltr"
            translate="no"
            sx={{ fontFamily: 'monospace', letterSpacing: '0.04em' }}
          >
            {row.discount_code}
          </Typography>
        </Stack>
      )}
    </Box>
  );
};
