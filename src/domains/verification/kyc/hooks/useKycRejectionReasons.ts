import type { KYCAssessRejectionReasonMeta } from '@/api/generated/api';
import type { KycAssessTarget } from '../mappers/search-kyc.mapper';

import {
  useApiRouterTypeUSERGetConsentDocumentKycRejectionTypes,
  useApiRouterTypeUSERGetNationalCardKycRejectionTypes,
} from '@/api/generated/api';

/**
 * The endpoints return the reasons keyed by code; the UI only ever renders them
 * as a list, so the flattening happens once here instead of in every consumer.
 */
const select = (data: Record<string, KYCAssessRejectionReasonMeta>) => Object.values(data);

/**
 * Predefined rejection reasons of the document being assessed. Each document has
 * its own reason set, so only the target's endpoint is fetched.
 */
export const useRejectionReasons = (target: KycAssessTarget | null | undefined) => {
  const nationalCard = useApiRouterTypeUSERGetNationalCardKycRejectionTypes({
    query: { enabled: target === 'nationalCard', select },
  });

  const commitment = useApiRouterTypeUSERGetConsentDocumentKycRejectionTypes({
    query: { enabled: target === 'commitment', select },
  });

  return target === 'commitment' ? commitment : nationalCard;
};
