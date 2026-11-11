import type { FC } from 'react';

import { Hand } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Alert, AlertTitle, Button, Grid, Stack } from '@mui/material';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { LoadingSection } from '@/components/loading-section';

import { useAuthContext } from '@/auth/context/use-auth-context';
import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import {
  useClaimOrder,
  useForceReleaseOrder,
  useOrder,
  useRejectOrder,
  useReleaseOrder,
} from '@/domains/gift-cards/hooks/useOrder';
import { isOrderConflict } from '@/domains/gift-cards/utils/api-errors';
import { canForceRelease } from '@/domains/gift-cards/utils/order-rules';
import { useTranslate } from '@/locales';
import { NotFound } from '@/pages/error/404';
import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { StatusChip } from '../components/status-chip';
import { CodesCard } from './components/codes-card';
import { CompleteForm } from './components/complete-form';
import { OrderSummary } from './components/order-summary';
import { OrderTimeline } from './components/order-timeline';
import { ReasonDialog } from './components/reason-dialog';
import { GuideButton } from '../components/guide/guide-button';

// ----------------------------------------------------------------------

/**
 * What an operator can do follows the order: claim while PENDING; complete, release
 * or reject while it is theirs; void, replace or reveal once it is finished. That work
 * leads the main column, with the order's facts beside it.
 */
const OrderPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const { user } = useAuthContext();
  const { can } = useRoles();
  const { id = '' } = useParams();

  const { data: order, isPending, isError } = useOrder(id);

  const claim = useClaimOrder(id);
  const release = useReleaseOrder(id);
  const forceRelease = useForceReleaseOrder(id);
  const reject = useRejectOrder(id);

  const [askRelease, setAskRelease] = useState(false);
  const [askForceRelease, setAskForceRelease] = useState(false);
  const [askReject, setAskReject] = useState(false);

  if (isPending) return <LoadingSection show />;
  if (isError || !order) return <NotFound />;

  const isMine = order.assigned_admin === user?.preferred_username;
  const isPendingOrder = order.status_type === 'PENDING';
  const inProgress = order.status_type === 'IN_PROGRESS';
  const hasCodes = order.status_type === 'COMPLETED' || order.status_type === 'PARTIALLY_COMPLETED';
  const showForceRelease = canForceRelease(
    order,
    user?.preferred_username,
    can(PERM.cardServiceForceReleaseGiftCardOrder)
  );

  const onClaim = async () => {
    try {
      await claim.mutateAsync(id);
      toast.success(tMessages('gift-card.claimed'));
    } catch {
      // `useClaimOrder` explains a lost claim and reloads the order
    }
  };

  const onRelease = async () => {
    try {
      await release.mutateAsync(undefined);
      toast.success(tMessages('gift-card.released'));
      push(paths.giftCards.queue);
    } catch {
      setAskRelease(false);
    }
  };

  const onForceRelease = async (reason: string) => {
    try {
      await forceRelease.mutateAsync(reason);
      toast.success(tMessages('gift-card.force-released'));
      push(paths.giftCards.queue);
    } catch (error) {
      // After a conflict the release no longer applies; otherwise the reason is kept to retry.
      if (isOrderConflict(error)) setAskForceRelease(false);
    }
  };

  const onReject = async (reason: string) => {
    try {
      await reject.mutateAsync(reason);
      toast.success(tMessages('gift-card.rejected'));
      setAskReject(false);
    } catch (error) {
      // After a conflict the reject no longer applies; otherwise the reason is kept to retry.
      if (isOrderConflict(error)) setAskReject(false);
    }
  };

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        heading={t('gift-card.order.title', { number: order.order_number })}
        links={[
          { name: t('gift-card.queue.title'), href: paths.giftCards.queue },
          { name: order.order_number },
        ]}
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusChip status={order.status_type} />
            {inProgress && isMine && (
              <>
                <Can perm={PERM.cardServiceReleaseGiftCardOrder}>
                  <Button variant="outlined" color="inherit" onClick={() => setAskRelease(true)}>
                    {t('gift-card.actions.release')}
                  </Button>
                </Can>
                <Can perm={PERM.cardServiceRejectGiftCardOrder}>
                  <Button variant="soft" color="error" onClick={() => setAskReject(true)}>
                    {t('gift-card.actions.reject')}
                  </Button>
                </Can>
              </>
            )}
            {showForceRelease && (
              <Button variant="soft" color="warning" onClick={() => setAskForceRelease(true)}>
                {t('gift-card.actions.force-release')}
              </Button>
            )}
            <GuideButton guide="order" compact />
          </Stack>
        }
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {isPendingOrder && can(PERM.cardServiceClaimGiftCardOrder) && (
              <Alert
                severity="warning"
                variant="outlined"
                icon={<Hand size={22} />}
                action={
                  <Button
                    variant="contained"
                    loading={claim.isPending}
                    onClick={() => void onClaim()}
                  >
                    {t('gift-card.actions.claim')}
                  </Button>
                }
                sx={{ alignItems: 'center' }}
              >
                <AlertTitle>{t('gift-card.order.claim-hint-title')}</AlertTitle>
                {t('gift-card.order.claim-hint')}
              </Alert>
            )}

            {inProgress && !isMine && (
              <Alert severity="info">
                {t('gift-card.order.assigned-to-other', { admin: order.assigned_admin })}
              </Alert>
            )}

            {order.reject_reason && (
              <Alert severity="error">
                {t('gift-card.order.user-saw-reason', { reason: order.reject_reason })}
              </Alert>
            )}

            {inProgress && isMine && (
              <Can perm={PERM.cardServiceCompleteGiftCardOrder}>
                <CompleteForm order={order} />
              </Can>
            )}
            {hasCodes && <CodesCard order={order} />}

            <OrderTimeline events={order.events} />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <OrderSummary order={order} />
        </Grid>
      </Grid>

      <ConfirmDialog
        open={askRelease}
        title={t('gift-card.order.release-title')}
        content={t('gift-card.order.release-content')}
        onClose={() => setAskRelease(false)}
        action={
          <Button variant="contained" loading={release.isPending} onClick={() => void onRelease()}>
            {t('gift-card.actions.release')}
          </Button>
        }
      />
      <ReasonDialog
        open={askForceRelease}
        title={t('gift-card.order.force-release-title')}
        label={t('gift-card.order.force-release-label')}
        helperText={t('gift-card.order.force-release-help', { admin: order.assigned_admin })}
        confirmLabel={t('gift-card.actions.force-release')}
        color="warning"
        loading={forceRelease.isPending}
        onConfirm={(reason) => void onForceRelease(reason)}
        onClose={() => setAskForceRelease(false)}
      />
      <ReasonDialog
        open={askReject}
        title={t('gift-card.order.reject-title')}
        label={t('gift-card.order.reject-label')}
        helperText={t('gift-card.order.reject-help')}
        confirmLabel={t('gift-card.actions.reject')}
        color="error"
        loading={reject.isPending}
        onConfirm={(reason) => void onReject(reason)}
        onClose={() => setAskReject(false)}
      />
    </Stack>
  );
};

export default OrderPage;
