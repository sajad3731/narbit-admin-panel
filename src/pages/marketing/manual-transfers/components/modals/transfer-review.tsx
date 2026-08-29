import type { MappedManualTransferConfirmation } from '@/domains/marketing/mappers/manual-transfer.mapper';
import type { FC, ReactNode } from 'react';

import { Alert, Divider, Grid, Stack, Typography } from '@mui/material';

import { subtractDecimalStrings } from '@/utils/number';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { ManualTransferTypeChipMapper } from '@/constants/chips';

// ----------------------------------------------------------------------

const Row: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <Grid size={{ xs: 12, sm: 6 }}>
    <Stack direction="column" sx={{ gap: 0.25 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      {typeof children === 'string' ? (
        <Typography variant="subtitle2">{children || '-'}</Typography>
      ) : (
        children
      )}
    </Stack>
  </Grid>
);

// ----------------------------------------------------------------------

interface TransferReviewProps {
  confirmation: MappedManualTransferConfirmation;
}

// ----------------------------------------------------------------------

/**
 * The dry run, as the endpoint answered it. Every figure here comes back from
 * `/confirmation` rather than from the form, so what the admin approves is what
 * the backend computed — the same body then goes to the execute endpoint.
 */
export const TransferReview: FC<TransferReviewProps> = ({ confirmation }) => {
  const { t } = useTranslate('common');

  const currency = confirmation.currency_type;

  // The endpoint hands back the balance rather than a verdict on it, so the
  // shortfall is worked out on the strings — a rial balance is far past where
  // a JS number stops being exact.
  const shortfall = subtractDecimalStrings(
    confirmation.sender_available_balance,
    confirmation.total_amount
  );
  const isInsufficient = !!shortfall?.startsWith('-');

  return (
    <Stack sx={{ gap: 2 }} className="ss02">
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {t('manual-transfer.review-hint')}
      </Typography>

      {confirmation.warning === 'MAX_TOTAL_AMOUNT_EXCEEDED' && (
        <Alert severity="warning">{t('manual-transfer.max-total-exceeded')}</Alert>
      )}
      {isInsufficient && (
        <Alert severity="error">{t('manual-transfer.insufficient-balance')}</Alert>
      )}

      <Grid container spacing={2}>
        <Row label={t('manual-transfer.transfer-title')}>{confirmation.title}</Row>
        <Row label={t('manual-transfer.transfer-type')}>
          <Stack direction="row">
            <TChip {...ManualTransferTypeChipMapper[confirmation.manual_transfer_type]} />
          </Stack>
        </Row>
        <Row label={t('manual-transfer.description')}>{confirmation.description ?? ''}</Row>
        <Row label={t('manual-transfer.notification')}>
          {confirmation.notification_type
            ? t(`notification-types.${confirmation.notification_type}`)
            : t('not-active')}
        </Row>

        <Grid size={12}>
          <Divider />
        </Grid>

        <Row label={t('manual-transfer.sender')}>
          {`${confirmation.sender.first_name ?? ''} ${confirmation.sender.last_name ?? ''} ${
            confirmation.sender.phone_number ?? ''
          }`.trim()}
        </Row>
        <Row label={t('manual-transfer.sender-balance')}>
          <ShowCurrency
            value={confirmation.sender_available_balance}
            currencyType={currency}
            typographyProps={{ sx: { color: isInsufficient ? 'error.main' : undefined } }}
            stackProps={{ sx: { justifyContent: 'flex-start' } }}
          />
        </Row>

        <Grid size={12}>
          <Divider />
        </Grid>

        <Row label={t('manual-transfer.recipient-count')}>
          {String(confirmation.recipient_count)}
        </Row>
        <Row label={t('manual-transfer.amount-per-recipient')}>
          <ShowCurrency
            value={confirmation.amount_per_recipient}
            currencyType={currency}
            stackProps={{ sx: { justifyContent: 'flex-start' } }}
          />
        </Row>
        <Row label={t('manual-transfer.total-amount')}>
          <ShowCurrency
            value={confirmation.total_amount}
            currencyType={currency}
            typographyProps={{ sx: { fontWeight: 'fontWeightBold' } }}
            stackProps={{ sx: { justifyContent: 'flex-start' } }}
          />
        </Row>
        <Row label={t('manual-transfer.max-total-amount')}>
          <ShowCurrency
            value={confirmation.max_total_amount}
            currencyType={currency}
            stackProps={{ sx: { justifyContent: 'flex-start' } }}
          />
        </Row>
      </Grid>
    </Stack>
  );
};
