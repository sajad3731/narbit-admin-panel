import type { CurrencyType } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import { Copy } from 'lucide-react';

import { Box, Chip, Skeleton, Stack, Tooltip, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { VerticalItem } from '@/components/vertical-item';

// ----------------------------------------------------------------------

/**
 * What the grey summary card shows. The review reads it off the confirmation
 * and the details dialog off the stored transfer; the two DTOs name the same
 * facts differently, so each side builds this shape. UI-only, so the keys are
 * ours.
 */
export interface TransferSummaryValues {
  recipientCount: number;
  amountPerRecipient: string | null;
  totalAmount: string | null;
  maxTotalAmount: string | null;
  isReward: boolean;
  isNotificationEnabled: boolean;
  currencyType: CurrencyType;
  currencyName?: string | null;
  senderUserUuid: string;
}

// ----------------------------------------------------------------------

/** The transfer's name, with its description underneath. */
export const TransferHeading: FC<{
  title?: string;
  description?: string | null;
  loading?: boolean;
}> = ({ title, description, loading }) => (
  <Stack sx={{ gap: 1 }}>
    <Typography variant="h6">{loading ? <Skeleton width={180} /> : title}</Typography>
    {loading ? (
      <Skeleton width={120} />
    ) : (
      !!description && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      )
    )}
  </Stack>
);

// ----------------------------------------------------------------------

/** The sender's id is too long for the card, so the chip copies it instead. */
const SourceIdChip: FC<{ uuid?: string }> = ({ uuid }) => {
  const { t } = useTranslate('common');

  if (!uuid) return <>-</>;

  return (
    <CopyableText text={uuid}>
      <Tooltip title={uuid}>
        <Chip
          size="small"
          variant="soft"
          color="info"
          label={
            <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, direction: 'ltr' }}>
              <span>{t('uuid')}</span>
              <Copy size={14} />
            </Stack>
          }
          sx={{ cursor: 'pointer' }}
        />
      </Tooltip>
    </CopyableText>
  );
};

// ----------------------------------------------------------------------

interface TransferSummaryProps {
  summary?: TransferSummaryValues;
  loading?: boolean;
  /** Outlines the card in red — the total has gone past the cap. */
  error?: boolean;
}

export const TransferSummary: FC<TransferSummaryProps> = ({ summary, loading, error }) => {
  const { t } = useTranslate('common');

  const activeLabel = (isActive?: boolean) => (isActive ? t('active') : t('not-active'));

  // Every amount on the card is in the transfer's own currency.
  const amount = (value?: string | null): ReactNode =>
    value ? (
      <ShowCurrency
        value={value}
        currencyType={summary?.currencyType}
        stackProps={{ sx: { justifyContent: 'flex-start' } }}
        typographyProps={{ sx: { fontWeight: 'fontWeightBold' } }}
      />
    ) : (
      '-'
    );

  const items: { label: string; value: ReactNode }[] = [
    {
      label: t('manual-transfer.people-count'),
      value: summary ? t('manual-transfer.persons', { count: summary.recipientCount }) : '-',
    },
    { label: t('manual-transfer.per-person'), value: amount(summary?.amountPerRecipient) },
    { label: t('manual-transfer.total-transfer'), value: amount(summary?.totalAmount) },
    { label: t('manual-transfer.cap'), value: amount(summary?.maxTotalAmount) },
    { label: t('manual-transfer.reward'), value: activeLabel(summary?.isReward) },
    { label: t('currency'), value: summary?.currencyName || summary?.currencyType || '-' },
    {
      label: t('manual-transfer.send-notification'),
      value: activeLabel(summary?.isNotificationEnabled),
    },
    {
      label: t('manual-transfer.source-id'),
      value: <SourceIdChip uuid={summary?.senderUserUuid} />,
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
        gap: 3,
        p: 3,
        borderRadius: 1,
        border: 1,
        borderColor: error ? 'error.main' : 'transparent',
        bgcolor: error ? 'background.paper' : 'background.neutral',
      }}
    >
      {items.map(({ label, value }) => (
        <VerticalItem
          key={label}
          title={label}
          text={value}
          isLoading={loading}
          textTypographyProps={{ variant: 'subtitle2' }}
        />
      ))}
    </Box>
  );
};
