import type { AnnouncementDetailDTO } from '../api/types';

import { useQuery } from '@tanstack/react-query';

import { contentGetAnnouncement } from '@/api/generated/api';
import { announcementKeys } from './internal-invalidations';

/** Audience states the worker is still moving through. */
const RESOLVING = new Set(['PENDING', 'RUNNING']);

export const AUDIENCE_POLL_MS = 3000;

export const isAudienceResolving = (detail: Pick<AnnouncementDetailDTO, 'audience_status_type'>) =>
  RESOLVING.has(detail.audience_status_type ?? '');

/**
 * The detail, polled while a resolution run is in flight so the audience panel
 * moves from PENDING to READY/FAILED without a reload.
 */
export const useAnnouncement = (id: string | null | undefined) =>
  useQuery({
    queryKey: announcementKeys.detail(id),
    queryFn: ({ signal }) => contentGetAnnouncement(id!, signal) as Promise<AnnouncementDetailDTO>,
    enabled: Boolean(id),
    refetchInterval: (query) =>
      query.state.data && isAudienceResolving(query.state.data) ? AUDIENCE_POLL_MS : false,
  });
