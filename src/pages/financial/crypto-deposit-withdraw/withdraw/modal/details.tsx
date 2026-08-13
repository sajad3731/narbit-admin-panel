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
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { toJalali } from '@/utils/date';

import {
  CryptoDestinationWalletChipMapper,
  CryptoWithdrawStatusChipMapper,
} from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { LoadingSection } from '@/components/loading-section';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { VerticalItem } from '@/components/vertical-item';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { useNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useNetworkCurrencyConfig';
import { useCryptoWithdrawal } from '@/domains/crypto/hooks/useCryptoWithdrawal';
import { useUser } from '@/domains/user/hooks/useUser';

// ----------------------------------------------------------------------

interface DetailsModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onApprove: () => void;
  onReject: () => void;
  onManualSubmit: () => void;
  onRevert: () => void;
  /** Read-only outside the financial section, where nothing is decided. */
  actionable?: boolean;
}

/** One label/value pair per column, laid out right to left like the rest of the panel. */
const Row: FC<{ children: ReactNode }> = ({ children }) => (
  <Grid container spacing={3}>
    {children}
  </Grid>
);

export const DetailsModal: FC<DetailsModalProps> = ({
  id,
  onApprove,
  onReject,
  onManualSubmit,
  onRevert,
  actionable = true,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const { data: withdrawal, isFetching } = useCryptoWithdrawal(id);
  // The withdrawal carries a user uuid, not the person behind it, and a network
  // config uuid rather than the network's name — both are looked up by uuid.
  const { data: user } = useUser(withdrawal?.user_uuid);
  const { data: networkConfig } = useNetworkCurrencyConfig(
    withdrawal?.network_currency_config_uuid
  );

  // Once the transaction is on-chain its real cost is known; until then the
  // estimate is the only figure there is.
  const networkFee = withdrawal?.network_actual_fee ?? withdrawal?.network_estimated_fee;

  // Only a withdrawal the backend can still act on gets the action row; every
  // other status opens the very same details, read-only. A withdrawal the hot
  // wallet could not cover is still the admin's to decide — approving it again
  // once the wallet is funded, or sending it by hand.
  const isPending =
    actionable &&
    (withdrawal?.status_type === 'WAITING_FOR_ADMIN_APPROVAL' ||
      withdrawal?.status_type === 'INSUFFICIENT_HOT_BALANCE');

  // Reverting a withdrawal that ran aground on its way to the chain is on hold
  // at the backend's request — the action below is commented out with it.
  // const isRevertable =
  //   withdrawal?.status_type === 'INSUFFICIENT_HOT_BALANCE' || withdrawal?.status_type === 'FAILED';

  /**
   * A manual completion records the link the admin pasted, and that is the one
   * to trust; otherwise the API builds the chain explorer's own link — for the
   * hot wallet's transfer as much as for one sent by hand.
   */
  const transactionLink =
    withdrawal?.manual_transaction_link || withdrawal?.explorer_transaction_url;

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
        {t('withdraw-confirmation')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ position: 'relative' }} className="ss02">
        <LoadingSection show={isFetching} />
        <Stack direction="column" divider={<Divider flexItem />} sx={{ gap: 3, py: 3 }}>
          {/* -------- who and where it stands -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('full-name')} text={user?.fullName || '-'} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem
                title={t('status')}
                text={
                  withdrawal?.status_type ? (
                    <TChip {...CryptoWithdrawStatusChipMapper[withdrawal.status_type]} />
                  ) : (
                    '-'
                  )
                }
              />
            </Grid>
          </Row>

          {/* -------- why it was turned down -------- */}
          {withdrawal?.rejection_reason && (
            <VerticalItem title={t('rejection-reason')} text={withdrawal.rejection_reason} />
          )}

          {/* -------- the figures -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('withdraw-amount')}
                text={
                  <ShowCurrency
                    value={withdrawal?.amount}
                    currencyType={withdrawal?.currency_type}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('fee')}
                text={
                  <ShowCurrency
                    value={withdrawal?.service_fee}
                    currencyType={withdrawal?.currency_type}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <VerticalItem
                title={t('final-amount')}
                text={
                  <ShowCurrency
                    value={withdrawal?.final_amount}
                    currencyType={withdrawal?.currency_type}
                    stackProps={{ sx: { justifyContent: 'start' } }}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            </Grid>
          </Row>

          {/* -------- where it is going -------- */}
          <Stack direction="column" spacing={3}>
            <VerticalItem
              title={t('destination-wallet')}
              text={
                <CopyableText
                  tooltip={isMobile}
                  text={withdrawal?.destination_address}
                  typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                />
              }
              badge={
                withdrawal?.transfer_type ? (
                  <TChip {...CryptoDestinationWalletChipMapper[withdrawal.transfer_type]} />
                ) : undefined
              }
            />
            {withdrawal?.destination_tag && (
              <VerticalItem
                title={t('destination-tag')}
                text={
                  <CopyableText
                    tooltip={false}
                    text={withdrawal.destination_tag}
                    typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                  />
                }
              />
            )}
          </Stack>

          {/* -------- what the admin sent by hand, once they have -------- */}
          {(withdrawal?.manual_source_address ||
            withdrawal?.manual_transaction_hash ||
            transactionLink) && (
            <Stack direction="column" sx={{ gap: 3 }}>
              {withdrawal?.manual_source_address && (
                <VerticalItem
                  title={t('source-wallet')}
                  text={
                    <CopyableText
                      tooltip={false}
                      text={withdrawal.manual_source_address}
                      typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                    />
                  }
                  badge={
                    // The chain confirmed the transfer the admin recorded.
                    withdrawal.manual_verified ? (
                      <TChip label="verified" color="success" />
                    ) : undefined
                  }
                />
              )}
              {withdrawal?.manual_transaction_hash && (
                <VerticalItem
                  title={t('transaction-hash')}
                  text={
                    <CopyableText
                      tooltip={false}
                      text={withdrawal.manual_transaction_hash}
                      typographyProps={{ variant: 'body1', sx: { fontWeight: 600 } }}
                    />
                  }
                />
              )}
              {transactionLink && (
                <VerticalItem
                  title={t('transaction-link')}
                  text={
                    <Link
                      href={transactionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="body1"
                      sx={{ fontWeight: 600, wordBreak: 'break-all' }}
                    >
                      {transactionLink}
                    </Link>
                  }
                />
              )}
              {withdrawal?.manual_sent_at && (
                <VerticalItem
                  title={t('deposit-date')}
                  text={toJalali(withdrawal.manual_sent_at)}
                />
              )}
            </Stack>
          )}

          {/* -------- the network and its cost -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('network')} text={networkConfig?.networkLabel || '-'} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('network-fee')} text={networkFee || '-'} />
            </Grid>
          </Row>

          {/* -------- when -------- */}
          <Row>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem
                title={t('registration-date')}
                text={toJalali(withdrawal?.created_at)}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <VerticalItem title={t('update-date')} text={toJalali(withdrawal?.updated_at)} />
            </Grid>
          </Row>
        </Stack>
      </DialogContent>

      {isPending && (
        <DialogActions>
          <Grid container spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
            {/* {isRevertable && (
              <Can perm={PERM.cryptoRevertWithdrawToPendingApproval}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Button
                    variant="soft"
                    color="warning"
                    fullWidth
                    startIcon={<RotateCcw size={20} />}
                    onClick={onRevert}
                    size="large"
                    disabled={isFetching}
                  >
                    {t('revert-to-review')}
                  </Button>
                </Grid>
              </Can>
            )} */}
            {isPending && (
              <>
                {/* The transfer the admin makes by hand is recorded against the
                    withdrawal, hash and all. */}
                <Can perm={PERM.cryptoCompleteWithdrawManually}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Button
                      variant="outlined"
                      color="inherit"
                      fullWidth
                      onClick={onManualSubmit}
                      size="large"
                      disabled={isFetching}
                    >
                      {t('manual-submit')}
                    </Button>
                  </Grid>
                </Can>
                <Can perm={PERM.cryptoRejectWithdraw}>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <Button
                      variant="soft"
                      color="error"
                      fullWidth
                      startIcon={<XCircle strokeWidth={1} />}
                      onClick={onReject}
                      size="large"
                      disabled={isFetching}
                    >
                      {t('reject')}
                    </Button>
                  </Grid>
                </Can>
                <Can perm={PERM.cryptoApproveWithdraw}>
                  <Grid size={{ xs: 6, sm: 4 }}>
                    <Button
                      variant="soft"
                      color="success"
                      fullWidth
                      startIcon={<CheckCircle2 strokeWidth={1} />}
                      onClick={onApprove}
                      size="large"
                      disabled={isFetching}
                    >
                      {t('confirm')}
                    </Button>
                  </Grid>
                </Can>
              </>
            )}
          </Grid>
        </DialogActions>
      )}
    </Dialog>
  );
};
