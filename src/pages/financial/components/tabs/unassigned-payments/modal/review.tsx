import type { BankAccountOwnerLookup } from '@/domains/bank-account/hooks/useBankAccountOwner';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';
import type { FC } from 'react';

import { CircleUserRound, RotateCcw } from 'lucide-react';

import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Skeleton,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { toApiShebaNumber } from '@/utils/bank';
import { fThousandSeparator } from '@/utils/number';

import { useBankAccountOwner } from '@/domains/bank-account/hooks/useBankAccountOwner';
import { useAssignIdentifiedDeposit } from '@/domains/identified-deposits/hooks/useAssignIdentifiedDeposit';
import { useUser } from '@/domains/user/hooks/useUser';
import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { toast } from '@/components/snackbar';
import { VerticalItem } from '@/components/vertical-item';

// ----------------------------------------------------------------------

interface ReviewModalProps {
  row: MappedIdentifiedDeposit | null;
  onClose: () => void;
  /** Absent when the role cannot complete a refund. */
  onRefund?: () => void;
  /** The role can find the account's owner and assign the deposit to them. */
  canAssign: boolean;
  /** The role can read the owner's profile — only their name depends on it. */
  canReadOwner: boolean;
}

/**
 * The sender's sheba (or card, when the bank gave none) is looked up among the
 * users' saved bank accounts. Its owner is who the deposit is assigned to; with
 * no owner there is nobody to assign it to, and only the refund is left.
 */
const getOwnerLookup = (row: MappedIdentifiedDeposit | null): BankAccountOwnerLookup | null => {
  if (!row) return null;
  const sheba = toApiShebaNumber(row.source_iban);
  if (sheba) return { sheba_number: sheba };
  if (row.source_card_number) return { card_number: row.source_card_number };
  return null;
};

export const ReviewModal: FC<ReviewModalProps> = ({
  row,
  onClose,
  onRefund,
  canAssign,
  canReadOwner,
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();
  const isMobile = useMediaQuery((tm) => tm.breakpoints.down('sm'));

  // ==================== OWNER LOOKUP ==================== //
  const { data: ownerUuid, isLoading: isOwnerLoading } = useBankAccountOwner(
    canAssign ? getOwnerLookup(row) : null
  );
  const { data: owner, isLoading: isUserLoading } = useUser(canReadOwner ? ownerUuid : null);

  const isLookingUp = isOwnerLoading || isUserLoading;
  // Nobody to assign to until the account's owner is known.
  const isAssignDisabled = isLookingUp || !ownerUuid;

  // ==================== API CALL ==================== //
  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: assign, isPending: isAssigning } = useAssignIdentifiedDeposit();

  const onAssign = () => {
    if (!row || !ownerUuid) return;
    assign(
      { id: row.id, user_uuid: ownerUuid },
      {
        onSuccess: () => {
          toast.success(m('financial-management.unassigned-payment.successful-assign'));
          onClose();
        },
      }
    );
  };

  const renderOwner = () => {
    if (isLookingUp) return <Skeleton variant="rounded" height={48} />;
    if (!ownerUuid) return null;
    // Without the profile the uuid still says who the deposit goes to.
    return <VerticalItem title={t('user')} text={owner?.fullName || ownerUuid} />;
  };

  const renderOwnerAlert = () => {
    if (isLookingUp) return <Skeleton variant="rounded" height={48} />;
    return ownerUuid ? (
      <Alert severity="success">{t('unassigned-payment.account-found')}</Alert>
    ) : (
      <Alert severity="warning">{t('unassigned-payment.account-not-found')}</Alert>
    );
  };

  return (
    <Dialog
      open={Boolean(row)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('deposit-slip-confirmation')}</DialogTitle>
      <DialogContent className="ss02">
        <Stack direction="column" divider={<Divider flexItem />} sx={{ gap: 3, py: 2 }}>
          {canAssign && renderOwner()}
          <Stack direction="column" sx={{ gap: 3 }}>
            <VerticalItem title={t('sheba-number')} text={row?.source_iban || '-'} />
            {canAssign && renderOwnerAlert()}
          </Stack>
          <VerticalItem
            title={t('amount')}
            text={`${fThousandSeparator(row?.amount || 0)} ${t('toman')}`}
          />
          <VerticalItem title={t('tracking-code')} text={row?.bank_reference_number || '-'} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Grid container spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
          {onRefund && (
            <Grid size={{ xs: canAssign ? 6 : 12 }}>
              <Button
                variant="soft"
                color="error"
                fullWidth
                size="large"
                startIcon={
                  isMobile ? undefined : (
                    <RotateCcw color={isAssigning ? 'currentColor' : theme.palette.error.main} />
                  )
                }
                onClick={onRefund}
                disabled={isAssigning}
              >
                {t('unassigned-payment.refund')}
              </Button>
            </Grid>
          )}
          {canAssign && (
            <Grid size={{ xs: onRefund ? 6 : 12 }}>
              <Button
                variant="soft"
                color="success"
                fullWidth
                size="large"
                startIcon={
                  isMobile || isAssigning ? undefined : (
                    <CircleUserRound
                      color={isAssignDisabled ? 'currentColor' : theme.palette.success.main}
                    />
                  )
                }
                onClick={onAssign}
                loading={isAssigning}
                disabled={isAssignDisabled}
              >
                {t('unassigned-payment.connect-to-account')}
              </Button>
            </Grid>
          )}
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
