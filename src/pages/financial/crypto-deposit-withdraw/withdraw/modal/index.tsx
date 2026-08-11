import type { ManualFormValues } from './manual/schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { useNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useNetworkCurrencyConfig';
import { useApproveCryptoWithdrawal } from '@/domains/crypto/hooks/useApproveCryptoWithdrawal';
import { useCryptoWithdrawal } from '@/domains/crypto/hooks/useCryptoWithdrawal';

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
  'DETAILS' | 'APPROVE_CONFIRM' | 'REJECT' | 'MANUAL_TRANSFER' | 'MANUAL_FORM' | 'MANUAL_CONFIRM';

interface WithdrawModalsProps {
  id: string | null;
  step: WithdrawModalStep | null;
  onStep: (step: WithdrawModalStep) => void;
  onClose: () => void;
}

export const WithdrawModals: FC<WithdrawModalsProps> = ({ id, step, onStep, onClose }) => {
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

  const { mutateAsync: approveWithdrawal, isPending } = useApproveCryptoWithdrawal(() => {
    closeAll();
    toast.success(m('financial-management.crypto-withdrawal.successful-approve'));
  });

  /**
   * The approve endpoint takes an admin note and nothing else, so a manual
   * transfer is recorded as an approval whose note carries the transfer's
   * details — the hash included, which is what makes it auditable later.
   */
  const composeManualNote = ({
    source_wallet_address,
    deposit_date,
    transaction_hash,
    transaction_link,
  }: ManualFormValues) =>
    [
      t('manual-withdraw-submit'),
      `${t('source-wallet-address')}: ${source_wallet_address}`,
      `${t('deposit-date')}: ${toJalali(deposit_date)}`,
      `${t('transaction-hash')}: ${transaction_hash}`,
      transaction_link ? `${t('transaction-link')}: ${transaction_link}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

  const onApprove = () => {
    if (!id) return;
    approveWithdrawal({ id });
  };

  const onManualApprove = () => {
    if (!id) return;
    approveWithdrawal({ id, admin_note: composeManualNote(methods.getValues()) });
  };

  // The form is only worth confirming once it holds a valid record.
  const onManualFormSubmit = methods.handleSubmit(() => onStep('MANUAL_CONFIRM'));

  return (
    <>
      <DetailsModal
        open={step === 'DETAILS'}
        onClose={closeAll}
        id={id}
        onApprove={() => onStep('APPROVE_CONFIRM')}
        onReject={() => onStep('REJECT')}
        onManualSubmit={() => onStep('MANUAL_TRANSFER')}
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

      <RejectModal open={step === 'REJECT'} onClose={closeAll} id={id} />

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
          <Button variant="contained" color="success" loading={isPending} onClick={onManualApprove}>
            {t('yes-confirm')}
          </Button>
        }
      />
    </>
  );
};
