import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { contentSearchAnnouncements } from '@/api/generated/api';
import { announcementKeys } from './internal-invalidations';
import {
  mapAnnouncementRow,
  mapSearchAnnouncementsInput,
  type MappedSearchAnnouncementsInput,
} from '../mappers/search-announcements.mapper';

export const useSearchAnnouncements = (params: MappedSearchAnnouncementsInput) =>
  useQuery({
    queryKey: [...announcementKeys.all, params],
    queryFn: ({ signal }) =>
      contentSearchAnnouncements(mapSearchAnnouncementsInput(params), signal),
    placeholderData: keepPreviousData,
    select: ({ items, total_count }) => ({
      rows: items?.map(mapAnnouncementRow) ?? [],
      total_count: total_count ?? 0,
    }),
  });
