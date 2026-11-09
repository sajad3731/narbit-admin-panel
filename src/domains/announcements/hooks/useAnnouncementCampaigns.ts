import type { CampaignOptionDTO } from '../api/types';

import { useMemo } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';

import { marketingGetCampaign } from '@/api/generated/api';

import { announcementKeys } from './internal-invalidations';
import { announcementsGetCampaignOptions } from '../api/endpoints';

// ----------------------------------------------------------------------

/** AN-16: campaigns running now — what a `campaign_membership` condition can pick. */
export const useCampaignOptions = (enabled = true) =>
  useQuery({
    queryKey: announcementKeys.campaignOptions,
    queryFn: ({ signal }) => announcementsGetCampaignOptions(signal),
    staleTime: 5 * 60 * 1000,
    enabled,
    select: (data) => data.items ?? [],
  });

export interface CampaignInfo extends CampaignOptionDTO {
  /** Not among the running campaigns any more (ended, or no longer active). */
  ended: boolean;
}

export interface CampaignLookup {
  options: CampaignOptionDTO[];
  optionsLoading: boolean;
  /** Known campaigns by uuid: the running ones plus any saved one loaded by uuid. */
  byUuid: Map<string, CampaignInfo>;
  /** Saved uuids still being loaded. */
  loading: Set<string>;
}

/**
 * Running campaigns, plus the ones a stored rule points at that are no longer
 * running — those are loaded one by one so their name still shows, tagged
 * "ended".
 */
export function useCampaignLookup(uuids: string[], enabled = true): CampaignLookup {
  const optionsQuery = useCampaignOptions(enabled);
  const options = useMemo(() => optionsQuery.data ?? [], [optionsQuery.data]);

  const missing = useMemo(() => {
    if (!optionsQuery.isSuccess) return [];
    const running = new Set(options.map((o) => o.campaign_uuid));
    return [...new Set(uuids)].filter((uuid) => uuid && !running.has(uuid));
  }, [uuids, options, optionsQuery.isSuccess]);

  const saved = useQueries({
    queries: missing.map((uuid) => ({
      queryKey: announcementKeys.campaign(uuid),
      queryFn: ({ signal }: { signal: AbortSignal }) => marketingGetCampaign(uuid, signal),
      staleTime: 10 * 60 * 1000,
      retry: false,
      enabled,
    })),
  });

  // `useQueries` hands back a new array every render; this changes only when a result does.
  const savedState = saved.map((q) => `${q.status}:${q.dataUpdatedAt}`).join('|');

  return useMemo(() => {
    const byUuid = new Map<string, CampaignInfo>(
      options.map((o) => [o.campaign_uuid, { ...o, ended: false }])
    );
    const loading = new Set<string>();
    missing.forEach((uuid, i) => {
      const query = saved[i];
      if (query?.data) {
        const c = query.data;
        byUuid.set(uuid, {
          campaign_uuid: c.campaign_uuid,
          name: c.name,
          campaign_type: c.campaign_type,
          started_at: c.started_at,
          ended_at: c.ended_at,
          ended: true,
        });
      } else if (query?.isLoading) {
        loading.add(uuid);
      }
    });
    return { options, optionsLoading: optionsQuery.isLoading, byUuid, loading };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, optionsQuery.isLoading, missing, savedState]);
}
