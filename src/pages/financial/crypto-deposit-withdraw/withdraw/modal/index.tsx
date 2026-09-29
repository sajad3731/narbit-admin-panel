import type { FC } from 'react';
import type { ManualFormValues } from './manual/schema';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';

import { Button } from '@mui/material';

import { useTranslate } from '@/locales';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { useNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useNetworkCurrencyConfig';
import { useApproveCryptoWithdrawal } from '@/domains/crypto/hooks/useApproveCryptoWithdrawal';
import { useCompleteCryptoWithdrawalManually } from '@/domains/crypto/hooks/useCompleteCryptoWithdrawalManually';
import { useCryptoWithdrawal } from '@/domains/crypto/hooks/useCryptoWithdrawal';
import { useRevertCryptoWithdrawalToPendingApproval } from '@/domains/crypto/hooks/useRevertCryptoWithdrawalToPendingApproval';

import { DetailsModal } from './details';
import { FormStep } from './manual/form-step';
import { getManualFormSchema, manualDefaultValues } from './manual/schema';
import { TransferStep } from './manual/transfer-step';
import { RejectModal } from './reject';

// ----------------------------------------------------------------------

/**
 * Every screen the withdrawal opens into. Approving and rejecting each go
 * through their own confirmation, and the manual route walks the admin from the
 * address they have to send to, through what they sent, to the same approval.
 */
export type WithdrawModalStep =
  | 'DETAILS'
  | 'APPROVE_CONFIRM'
  | 'REJECT'
  | 'REVERT_CONFIRM'
  | 'MANUAL_TRANSFER'
  | 'MANUAL_FORM'
  | 'MANUAL_CONFIRM';

interface WithdrawModalsProps {
  id: string | null;
  step: WithdrawModalStep | null;
  onStep: (step: WithdrawModalStep) => void;
  onClose: () => void;
  /**
   * Read-only outside the financial section: the user's own page lists the same
   * withdrawals, but deciding one is not what an admin goes there to do.
   */
  actionable?: boolean;
}

export const WithdrawModals: FC<WithdrawModalsProps> = ({
  id,
  step,
  onStep,
  onClose,
  actionable = true,
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // The manual form outlives its own step: the confirmation that follows it
  // sends what was typed here.
  const methods = useForm<ManualFormValues>({
    resolver: zodResolver(getManualFormSchema(t) as any),
    defaultValues: manualDefaultValues,
    mode: 'onBlur',
  });

  const { data: withdrawal } = useCryptoWithdrawal(id);
  const { data: networkConfig } = useNetworkCurrencyConfig(
    withdrawal?.network_currency_config_uuid
  );

  const closeAll = () => {
    methods.reset(manualDefaultValues);
    onClose();
  };

  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: approveWithdrawal, isPending } = useApproveCryptoWithdrawal(() => {
    closeAll();
    toast.success(m('financial-management.crypto-withdrawal.successful-approve'));
  });

  const { mutate: completeManually, isPending: isCompleting } = useCompleteCryptoWithdrawalManually(
    () => {
      closeAll();
      toast.success(m('financial-management.crypto-withdrawal.successful-manual-complete'));
    }
  );

  const { mutate: revertToPending, isPending: isReverting } =
    useRevertCryptoWithdrawalToPendingApproval(() => {
      closeAll();
      toast.success(m('financial-management.crypto-withdrawal.successful-revert'));
    });

  const onApprove = () => {
    if (!id) return;
    approveWithdrawal({ id });
  };

  /** The transfer the admin made by hand, recorded against the withdrawal. */
  const onManualComplete = () => {
    if (!id) return;

    // The picker hands back a dayjs date; the endpoint reads a timestamp.
    const { manual_sent_at, ...values } = methods.getValues();

    completeManually({
      id,
      ...values,
      manual_sent_at: manual_sent_at ? dayjs(manual_sent_at).toISOString() : undefined,
    });
  };

  const onRevert = () => {
    if (!id) return;
    revertToPending(id);
  };

  // The form is only worth confirming once it holds a valid record.
  const onManualFormSubmit = methods.handleSubmit(() => onStep('MANUAL_CONFIRM'));

  return (
    <>
      <DetailsModal
        open={step === 'DETAILS'}
        onClose={closeAll}
        id={id}
        actionable={actionable}
        onApprove={() => onStep('APPROVE_CONFIRM')}
        onReject={() => onStep('REJECT')}
        onManualSubmit={() => onStep('MANUAL_TRANSFER')}
        onRevert={() => onStep('REVERT_CONFIRM')}
      />

      <ConfirmDialog
        open={step === 'APPROVE_CONFIRM'}
        onClose={() => onStep('DETAILS')}
        title={t('are-you-sure')}
        content={t('approve-withdraw-confirmation-message')}
        cancelLabel={t('no-back')}
        action={
          <Button variant="contained" color="success" loading={isPending} onClick={onApprove}>
            {t('yes-confirm')}
          </Button>
        }
      />

      <RejectModal
        open={step === 'REJECT'}
        onClose={closeAll}
        onBack={() => onStep('DETAILS')}
        id={id}
      />

      {/* A withdrawal that could not go through goes back in front of an admin. */}
      <ConfirmDialog
        open={step === 'REVERT_CONFIRM'}
        onClose={() => onStep('DETAILS')}
        title={t('are-you-sure')}
        content={t('revert-withdraw-confirmation-message')}
        cancelLabel={t('no-back')}
        action={
          <Button variant="contained" color="warning" loading={isReverting} onClick={onRevert}>
            {t('yes-confirm')}
          </Button>
        }
      />

      {/* -------- Manual submit: send, record, confirm -------- */}
      <TransferStep
        open={step === 'MANUAL_TRANSFER'}
        onClose={closeAll}
        withdrawal={withdrawal}
        networkLabel={networkConfig?.networkLabel}
        onBack={() => onStep('DETAILS')}
        onContinue={() => onStep('MANUAL_FORM')}
      />

      <Form methods={methods}>
        <FormStep
          open={step === 'MANUAL_FORM'}
          onClose={closeAll}
          onCancel={() => onStep('MANUAL_TRANSFER')}
          onSubmit={onManualFormSubmit}
        />
      </Form>

      <ConfirmDialog
        open={step === 'MANUAL_CONFIRM'}
        onClose={() => onStep('MANUAL_FORM')}
        title={t('are-you-sure')}
        content={t('manual-submit-confirmation-message')}
        cancelLabel={t('no-back')}
        action={
          <Button
            variant="contained"
            color="success"
            loading={isCompleting}
            onClick={onManualComplete}
          >
            {t('yes-confirm')}
          </Button>
        }
      />
    </>
  );
};
