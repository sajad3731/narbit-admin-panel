import type { DialogProps } from '@mui/material';
import type { FC, ReactNode } from 'react';

import { CheckCircle2, X, XCircle } from 'lucide-react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Link,
  Stack,
  useTheme,
} from '@mui/material';

import { toJalali } from '@/utils/date';

import { CryptoDepositStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { LoadingSection } from '@/components/loading-section';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { VerticalItem } from '@/components/vertical-item';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { useCryptoDeposit } from '@/domains/crypto/hooks/useCryptoDeposit';
import { useUser } from '@/domains/user/hooks/useUser';

// ----------------------------------------------------------------------

interface DetailsModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onApprove: () => void;
  onReject: () => void;
  /** Read-only outside the financial section, where nothing is decided. */
  actionable?: boolean;
}

/** One label/value pair per column, laid out right to left like the rest of the panel. */
const Row: FC<{ children: ReactNode }> = ({ children }) => (
  <Grid container spacing={3}>
    {children}
  </Grid>
);

/**
 * The deposit's own details, laid out like the withdrawal's. A deposit carries
 * less than a withdrawal does — the chain credits an address the platform owns,
 * so there is no destination to show and no network config behind it, only the
 * currency, what it was worth, and how far the chain has confirmed it.
 */
export const DetailsModal: FC<DetailsModalProps> = ({
  id,
  onApprove,
  onReject,
  actionable = true,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const { data: deposit, isFetching } = useCryptoDeposit(id);
  // The deposit carries a user uuid, not the person behind it.
  const { data: user } = useUser(deposit?.user_uuid);

  // Only a deposit the backend can still act on gets the action row; every
  // other status opens the very same details, read-only.
  const isPending = actionable && deposit?.status_type === 'WAITING_FOR_ADMIN_APPROVAL';

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            width: 'fit-content',
          },
        },
      }}
      {...dialogProps}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('deposit-confirmation')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ position: 'relative' }} className="ss02">
        <LoadingSection show={isFetching} />
        <Stack direction="column" divider={<Divider flexItem />} sx={{ gap: 3, py: 1 }}>
          {/* -------- who and where it stands -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('full-name')} text={user?.fullName || '-'} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem
                title={t('status')}
                text={
                  deposit?.status_type ? (
                    <TChip {...CryptoDepositStatusChipMapper[deposit.status_type]} />
                  ) : (
                    '-'
                  )
                }
              />
            </Grid>
          </Row>

          {/* -------- the figures -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('cryptocurrency')}
                text={
                  <ShowWithLogo
                    url={deposit?.currency_meta?.logo_url}
                    name={deposit?.currency_meta?.persian_name}
                    code={deposit?.currency_type}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('deposit-amount')}
                text={
                  <ShowCurrency
                    value={deposit?.amount}
                    currencyType={deposit?.currency_type}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('value-in-toman')}
                text={
                  <ShowCurrency
                    value={deposit?.value_in_irr}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
          </Row>

          {/* -------- how far the chain is along -------- */}
          <Stack direction="column" sx={{ gap: 3 }}>
            <VerticalItem
              title={t('confirmations')}
              text={String(deposit?.confirmation_number ?? '-')}
            />
            {/* The chain explorer's own page for the transfer, built by the API
                from the network's template. */}
            {deposit?.explorer_transaction_url && (
              <VerticalItem
                title={t('transaction-link')}
                text={
                  <Link
                    href={deposit.explorer_transaction_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body1"
                    sx={{ fontWeight: 600, wordBreak: 'break-all' }}
                  >
                    {deposit.explorer_transaction_url}
                  </Link>
                }
              />
            )}
          </Stack>

          {/* -------- when -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('registration-date')} text={toJalali(deposit?.created_at)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('update-date')} text={toJalali(deposit?.updated_at)} />
            </Grid>
          </Row>
        </Stack>
      </DialogContent>

      {isPending && (
        <DialogActions>
          <Grid container spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
            <Can perm={PERM.cryptoApproveDeposit}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Button
                  variant="soft"
                  color="success"
                  fullWidth
                  startIcon={<CheckCircle2 color={theme.palette.success.main} />}
                  onClick={onApprove}
                  size="large"
                  disabled={isFetching}
                >
                  {t('confirm')}
                </Button>
              </Grid>
            </Can>
            <Can perm={PERM.cryptoRejectDeposit}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Button
                  variant="soft"
                  color="error"
                  fullWidth
                  startIcon={<XCircle color={theme.palette.error.main} />}
                  onClick={onReject}
                  size="large"
                  disabled={isFetching}
                >
                  {t('reject')}
                </Button>
              </Grid>
            </Can>
          </Grid>
        </DialogActions>
      )}
    </Dialog>
  );
};
