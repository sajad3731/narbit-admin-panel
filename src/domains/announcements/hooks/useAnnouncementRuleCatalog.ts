import { useQuery } from '@tanstack/react-query';

import { contentGetAnnouncementRuleCatalog } from '@/api/generated/api';
import { normalizeRuleCatalog } from '../utils/rule-catalog';
import { announcementKeys } from './internal-invalidations';

/** Fields, operators and value types for the rule builder. */
export const useAnnouncementRuleCatalog = (enabled = true) =>
  useQuery({
    queryKey: announcementKeys.ruleCatalog,
    queryFn: ({ signal }) => contentGetAnnouncementRuleCatalog(signal),
    staleTime: 10 * 60 * 1000,
    enabled,
    select: normalizeRuleCatalog,
  });
