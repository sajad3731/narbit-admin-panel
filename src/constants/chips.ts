import type { ChipProps } from '@mui/material/Chip';
import type { OTCTradeStatusType } from 'src/api/generated/api';

export const TradeStatusChipMapper: Record<
  OTCTradeStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIAL: { label: 'trade-status.INITIAL', color: 'info' },
  SENT: { label: 'trade-status.SENT', color: 'warning' },
  COMPLETED: { label: 'trade-status.COMPLETED', color: 'success' },
  AWAITING_FULFILLMENT: { label: 'trade-status.AWAITING_FULFILLMENT', color: 'secondary' },
  INCOMPLETE: { label: 'trade-status.INCOMPLETE', color: 'error' },
};
