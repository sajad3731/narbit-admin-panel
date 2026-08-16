import type { FC } from 'react';

import { ApproveModal } from './approve';
import { DetailsModal } from './details';
import { RejectModal } from './reject';

// ----------------------------------------------------------------------

/**
 * Every screen a deposit opens into: its details, and — where the admin is
 * allowed to decide — the approval and the rejection that follow from them.
 */
export type DepositModalStep = 'DETAILS' | 'APPROVE' | 'REJECT';

interface DepositModalsProps {
  id: string | null;
  step: DepositModalStep | null;
  onStep: (step: DepositModalStep) => void;
  onClose: () => void;
  /**
   * Read-only outside the financial section: the user's own page lists the same
   * deposits, but approving one is not what an admin goes there to do.
   */
  actionable?: boolean;
}

export const DepositModals: FC<DepositModalsProps> = ({
  id,
  step,
  onStep,
  onClose,
  actionable = true,
}) => (
  <>
    <DetailsModal
      open={step === 'DETAILS'}
      onClose={onClose}
      id={id}
      actionable={actionable}
      onApprove={() => onStep('APPROVE')}
      onReject={() => onStep('REJECT')}
    />

    <ApproveModal
      open={step === 'APPROVE'}
      onClose={onClose}
      id={id}
      onReject={() => onStep('REJECT')}
    />

    <RejectModal
      open={step === 'REJECT'}
      onClose={onClose}
      onBack={() => onStep('DETAILS')}
      id={id}
    />
  </>
);
