import { useQuery } from '@tanstack/react-query';

import { contentGetAnnouncementCatalog } from '@/api/generated/api';
import { announcementKeys } from './internal-invalidations';

/** Variants, icons, commands, placements — the only source the editor offers. */
export const useAnnouncementCatalog = () =>
  useQuery({
    queryKey: announcementKeys.catalog,
    queryFn: ({ signal }) => contentGetAnnouncementCatalog(signal),
    staleTime: 10 * 60 * 1000,
  });
