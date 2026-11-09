import type { QueryClient } from '@tanstack/react-query';

export const announcementKeys = {
  all: ['announcements'] as const,
  detail: (id: string | null | undefined) => ['announcement', id] as const,
  runs: (id: string | null | undefined) => ['announcement', id, 'runs'] as const,
  audience: (id: string | null | undefined) => ['announcement', id, 'audience'] as const,
  catalog: ['announcement-catalog'] as const,
  ruleCatalog: ['announcement-rule-catalog'] as const,
  campaignOptions: ['announcement-rule-catalog', 'campaign-options'] as const,
  campaign: (uuid: string) => ['announcement-rule-catalog', 'campaign', uuid] as const,
};

/** A write to one announcement dates the list and everything under its key. */
export const invalidateAfterAnnouncementChange = (queryClient: QueryClient, id?: string) => {
  queryClient.invalidateQueries({ queryKey: announcementKeys.all });
  if (id) queryClient.invalidateQueries({ queryKey: announcementKeys.detail(id) });
};
