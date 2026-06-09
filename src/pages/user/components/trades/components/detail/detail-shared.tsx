import type { FC, ReactNode } from 'react';
import type { ChipProps } from '@mui/material/Chip';
import type {
  CurrencyMeta,
  StrategyType,
  TradeSideType,
  OTCOrderAttemptStatusType,
} from 'src/api/generated/api';

import i18n from 'i18next';

import { Stack, Tooltip, Typography } from '@mui/material';

import { rialToToman } from 'src/utils/number';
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

/** Backend currency code for rial. The panel always presents rial as Toman. */
const RIAL_CODE = 'IRR';

/**
 * Display label for a currency code. Rial (`IRR`) is shown as Toman, matching
 * the rest of the panel; any other code is shown as-is.
 */
export const currencyDisplayLabel = (currency?: string): string | undefined => {
  if (!currency) return undefined;
  return currency === RIAL_CODE
    ? i18n.t('toman', { ns: 'common', defaultValue: 'تومان' })
    : currency;
};

/**
 * Format a Decimal-string amount with an optional currency suffix. Null/empty → em dash.
 * Rial amounts (`currency === 'IRR'`) are converted to Toman and labelled accordingly.
 */
export const fmtAmount = (value: string | number | null | undefined, currency?: string): string => {
  if (value === null || value === undefined || value === '') return EMPTY;
  const amount = currency === RIAL_CODE ? rialToToman(value) : value;
  const formatted = fNumber(amount);
  if (formatted === '') return EMPTY;
  const label = currencyDisplayLabel(currency);
  return label ? `${formatted} ${label}` : formatted;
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
