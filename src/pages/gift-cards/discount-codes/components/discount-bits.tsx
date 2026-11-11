import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { DiscountState } from '@/domains/gift-cards/utils/discount-rules';
import type { ChipProps } from '@mui/material/Chip';
import type { FC, ReactElement } from 'react';

import { Ban, CalendarClock, CircleCheck, CircleOff, Copy, Trash2 } from 'lucide-react';

import { Box, Chip, IconButton, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';

import {
  getUserCapProgress,
  isDiscountExpired,
  isDiscountScheduled,
} from '@/domains/gift-cards/utils/discount-rules';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { fDiscountValue, fRial, fWindowDate } from '../utils';

// ----------------------------------------------------------------------

interface CodeTextProps {
  code: string;
  variant?: 'subtitle2' | 'h4';
  /** A deleted code's text is free again: struck through so it is not mistaken for live. */
  struck?: boolean;
}

/** The code as the user types it: Latin, monospace, left to right, one tap to copy. */
export const CodeText: FC<CodeTextProps> = ({ code, variant = 'subtitle2', struck = false }) => {
  const { t } = useTranslate('common');
  const { copy } = useCopyToClipboard();

  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0 }}>
      <Typography
        variant={variant}
        component="span"
        dir="ltr"
        translate="no"
        noWrap
        sx={{
          fontFamily: 'monospace',
          letterSpacing: '0.04em',
          ...(struck && { textDecoration: 'line-through' }),
        }}
      >
        {code}
      </Typography>
      <Tooltip title={t('gift-card.actions.copy')}>
        <IconButton
          size="small"
          aria-label={t('gift-card.discount.copy-code', { code })}
          onClick={(event) => {
            event.stopPropagation();
            void copy(code);
          }}
        >
          <Copy size={variant === 'h4' ? 18 : 14} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
};

// ----------------------------------------------------------------------

const STATE_CHIP: Record<DiscountState, { color: ChipProps['color']; icon: ReactElement }> = {
  ACTIVE: { color: 'success', icon: <CircleCheck size={14} /> },
  SCHEDULED: { color: 'info', icon: <CalendarClock size={14} /> },
  INACTIVE: { color: 'default', icon: <CircleOff size={14} /> },
  EXPIRED: { color: 'error', icon: <Ban size={14} /> },
  DELETED: { color: 'default', icon: <Trash2 size={14} /> },
};

/** Icon and word together, so the state never hangs on the chip's colour alone. */
export const DiscountStateChip: FC<{ state: DiscountState }> = ({ state }) => {
  const { t } = useTranslate('common');
  const { color, icon } = STATE_CHIP[state];

  return (
    <Chip
      size="small"
      variant="soft"
      color={color}
      icon={icon}
      label={t(`gift-card.discount.state.${state}`)}
    />
  );
};

// ----------------------------------------------------------------------

type Code = GiftCardDiscountCodeOutputDTOV1;

/** `۲۰٪ از کارمزد`, with the rial cap underneath when the code has one. */
export const DiscountValue: FC<{
  code: Pick<Code, 'discount_rate' | 'target_type' | 'max_discount_irr'>;
}> = ({ code }) => {
  const { t } = useTranslate('common');

  return (
    <Box className="ss02">
      <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
        {fDiscountValue(t, code)}
      </Typography>
      {code.max_discount_irr && (
        <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
          {t('gift-card.discount.cap', { amount: fRial(t, code.max_discount_irr) })}
        </Typography>
      )}
    </Box>
  );
};

/** When the code stops working, and whether it already has or has not started yet. */
export const DiscountExpiry: FC<{ code: Pick<Code, 'started_at' | 'expires_at'> }> = ({ code }) => {
  const { t } = useTranslate('common');
  const expired = isDiscountExpired(code);
  const scheduled = !expired && isDiscountScheduled(code);

  return (
    <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }} className="ss02">
      <Typography
        variant="body2"
        sx={{ whiteSpace: 'nowrap', color: code.expires_at ? 'text.primary' : 'text.secondary' }}
      >
        {code.expires_at ? fWindowDate(code.expires_at) : t('gift-card.discount.no-expiry')}
      </Typography>
      {expired && (
        <Chip
          size="small"
          variant="soft"
          color="error"
          icon={<Ban size={12} />}
          label={t('gift-card.discount.state.EXPIRED')}
        />
      )}
      {scheduled && (
        <Tooltip title={t('gift-card.discount.starts-at', { date: fWindowDate(code.started_at) })}>
          <Chip
            size="small"
            variant="soft"
            color="info"
            icon={<CalendarClock size={12} />}
            label={t('gift-card.discount.state.SCHEDULED')}
          />
        </Tooltip>
      )}
    </Stack>
  );
};

/** Users against the cap when there is one, else the plain count of orders. */
export const DiscountUsage: FC<{
  code: Pick<Code, 'used_count' | 'used_user_count' | 'max_users'>;
}> = ({ code }) => {
  const { t } = useTranslate('common');
  const progress = getUserCapProgress(code);

  if (progress === null) {
    return (
      <Typography variant="body2" className="ss02" sx={{ whiteSpace: 'nowrap' }}>
        {t('gift-card.discount.usage.orders', { count: fNumber(code.used_count) })}
      </Typography>
    );
  }

  const label = t('gift-card.discount.usage.users', {
    used: fNumber(code.used_user_count),
    max: fNumber(code.max_users),
  });

  return (
    <Box className="ss02" sx={{ minWidth: 112 }}>
      <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
        {label}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={progress}
        color={progress >= 100 ? 'error' : 'primary'}
        aria-label={label}
        sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
      />
    </Box>
  );
};
