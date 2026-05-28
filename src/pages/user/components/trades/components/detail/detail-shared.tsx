import type { FC, ReactNode } from 'react';
import type { ChipProps } from '@mui/material/Chip';
import type {
  CurrencyMeta,
  StrategyType,
  TradeSideType,
  OTCOrderAttemptStatusType,
} from 'src/api/generated/api';

import { Stack, Tooltip, Typography } from '@mui/material';

import { fNumber } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

export const DetailRow: FC<{ label: string; value: ReactNode }> = ({ label, value }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Stack direction="row" alignItems="center" sx={{ wordBreak: 'break-all', textAlign: 'end' }}>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant="caption" dir="ltr">
          {value}
        </Typography>
      ) : (
        value
      )}
    </Stack>
  </Stack>
);

// ----------------------------------------------------------------------

const EMPTY = '—';

/** Format a Decimal-string amount with an optional currency suffix. Null/empty → em dash. */
export const fmtAmount = (value: string | number | null | undefined, currency?: string): string => {
  if (value === null || value === undefined || value === '') return EMPTY;
  const formatted = fNumber(value);
  if (formatted === '') return EMPTY;
  return currency ? `${formatted} ${currency}` : formatted;
};

/** Format a 0..100 percentage number. */
export const fmtPercent = (value: number): string =>
  `${fNumber(value, { maximumFractionDigits: 2 })}%`;

/** `base / quote` market label, preferring Persian currency names when present. */
export const marketLabel = (
  baseCurrency: string,
  quoteCurrency: string,
  baseMeta?: CurrencyMeta | null,
  quoteMeta?: CurrencyMeta | null
): string =>
  `${baseMeta?.persian_name ?? baseCurrency} / ${quoteMeta?.persian_name ?? quoteCurrency}`;

// ----------------------------------------------------------------------

export const SideChip: FC<{ side: TradeSideType; size?: ChipProps['size'] }> = ({
  side,
  size = 'small',
}) => {
  const { t } = useTranslate('common');
  return (
    <TChip size={size} label={t(`side.${side}`)} color={side === 'BUY' ? 'success' : 'error'} />
  );
};

export const StrategyChip: FC<{ strategy: StrategyType; size?: ChipProps['size'] }> = ({
  strategy,
  size = 'small',
}) => {
  const { t } = useTranslate('common');
  return <TChip size={size} variant="outlined" label={t(`strategy-type.${strategy}`)} />;
};

const ATTEMPT_STATUS_COLOR: Record<OTCOrderAttemptStatusType, ChipProps['color']> = {
  INITIAL: 'info',
  PENDING: 'warning',
  SENT: 'warning',
  FULL_FILLED: 'success',
  INCOMPLETE: 'error',
  FAILED: 'error',
  CANCELED: 'default',
};

export const AttemptStatusChip: FC<{ status: OTCOrderAttemptStatusType }> = ({ status }) => {
  const { t } = useTranslate('common');
  return (
    <TChip
      size="small"
      label={t(`attempt-status.${status}`)}
      color={ATTEMPT_STATUS_COLOR[status]}
    />
  );
};

// ----------------------------------------------------------------------

/** A uuid shown as an 8-char prefix with a tooltip carrying the full value. */
export const UuidShort: FC<{ uuid: string }> = ({ uuid }) => (
  <Tooltip title={uuid} placement="top">
    <Typography variant="caption" dir="ltr">
      {uuid.slice(0, 8)}…
    </Typography>
  </Tooltip>
);
