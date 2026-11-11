import type {
  KYCConsentDocumentRejectionReasonType,
  KYCNationalCardRejectionReasonType,
} from '@/api/generated/api';
import type { KycAssessTarget, MappedSearchKyc } from '../mappers/search-kyc.mapper';

import { useCallback } from 'react';

import { useTranslate } from '@/locales';

import { toast } from '@/components/snackbar';

import { canAssessKycTarget } from '../mappers/search-kyc.mapper';
import { useAssessCommitment } from './useAssessCommitment';
import { useAssessNationalCard } from './useAssessNationalCard';

// ----------------------------------------------------------------------

/** A rejection reason of either document; the reject form only offers the target's own set. */
export type KycRejectionReason =
  KYCNationalCardRejectionReasonType | KYCConsentDocumentRejectionReasonType;

export interface KycRejectionValues {
  reason?: KycRejectionReason | null;
  description?: string | null;
}

/** Message keys per target, so approve/reject read the same on both documents. */
const MESSAGE_KEY: Record<KycAssessTarget, { approved: string; rejected: string }> = {
  nationalCard: {
    approved: 'kyc.national-card-approved',
    rejected: 'kyc.national-card-rejected',
  },
  commitment: {
    approved: 'kyc.commitment-approved',
    rejected: 'kyc.commitment-rejected',
  },
};

/**
 * The approve/reject side of a KYC request for one document. Owns the ordering
 * guard (the commitment cannot be assessed before the national card is
 * approved) and the success toasts, so the modals stay presentational.
 *
 * Both handlers resolve to `true` only when the API call succeeded — callers
 * use that to decide whether to advance the flow. API errors are toasted
 * globally by the axios interceptor.
 */
export const useKycAssessment = (target: KycAssessTarget) => {
  const { t: m } = useTranslate('messages');

  const { mutateAsync: assessNationalCard, isPending: nationalCardPending } =
    useAssessNationalCard();
  const { mutateAsync: assessCommitment, isPending: commitmentPending } = useAssessCommitment();

  const assess = useCallback(
    async (
      row: MappedSearchKyc | null,
      assessType: 'APPROVED' | 'REJECTED',
      values?: KycRejectionValues
    ): Promise<boolean> => {
      if (!row?.id) return false;

      if (!canAssessKycTarget(row, target)) {
        toast.error(m('kyc.national-card-must-be-approved-first'));
        return false;
      }

      try {
        // The reject form validates the reason against the target's own enum,
        // so narrowing it to that document's type here is safe.
        if (target === 'nationalCard') {
          await assessNationalCard({
            id: row.id,
            assessType,
            description: values?.description,
            reason: values?.reason as KYCNationalCardRejectionReasonType | null | undefined,
          });
        } else {
          await assessCommitment({
            id: row.id,
            assessType,
            description: values?.description,
            reason: values?.reason as KYCConsentDocumentRejectionReasonType | null | undefined,
          });
        }
        toast.success(
          m(assessType === 'APPROVED' ? MESSAGE_KEY[target].approved : MESSAGE_KEY[target].rejected)
        );
        return true;
      } catch (error) {
        // The API error toast is shown globally by the axios interceptor.
        console.error(error);
        return false;
      }
    },
    [target, assessNationalCard, assessCommitment, m]
  );

  const approve = useCallback((row: MappedSearchKyc | null) => assess(row, 'APPROVED'), [assess]);

  const reject = useCallback(
    (row: MappedSearchKyc | null, values: KycRejectionValues) => assess(row, 'REJECTED', values),
    [assess]
  );

  return {
    approve,
    reject,
    isPending: nationalCardPending || commitmentPending,
  };
};
