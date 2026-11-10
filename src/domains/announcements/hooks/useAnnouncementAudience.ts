import type { RuleNodeDTO, AnnouncementAudienceUploadMode } from '../api/types';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  contentResolveAnnouncementAudience,
  contentSearchAnnouncementAudienceRuns,
  contentSearchAnnouncementAudienceUsers,
  contentUploadAnnouncementAudienceUsers,
} from '@/api/generated/api';

import { announcementsPreviewAudienceCount } from '../api/endpoints';
import { AUDIENCE_POLL_MS } from './useAnnouncement';
import { announcementKeys, invalidateAfterAnnouncementChange } from './internal-invalidations';

// ----------------------------------------------------------------------

/** Run history, newest first; polled together with the detail while resolving. */
export const useAudienceRuns = (
  id: string | null | undefined,
  page: { page: number; page_size: number },
  resolving: boolean
) =>
  useQuery({
    queryKey: [...announcementKeys.runs(id), page],
    queryFn: ({ signal }) => contentSearchAnnouncementAudienceRuns(id!, page, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
    refetchInterval: resolving ? AUDIENCE_POLL_MS : false,
  });

/** The users in the stored snapshot (or uploaded list). */
export const useAudienceUsers = (
  id: string | null | undefined,
  page: { page: number; page_size: number },
  enabled = true
) =>
  useQuery({
    queryKey: [...announcementKeys.audience(id), page],
    queryFn: ({ signal }) => contentSearchAnnouncementAudienceUsers(id!, page, signal),
    enabled: Boolean(id) && enabled,
    placeholderData: keepPreviousData,
  });

/** "Update audience" — 202 with a PENDING run; the detail poll takes it from there. */
export const useResolveAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['announcementsResolveAudience'],
    mutationFn: ({ id }: { id: string }) => contentResolveAnnouncementAudience(id),
    onSuccess: (_run, { id }) => {
      invalidateAfterAnnouncementChange(queryClient, id);
      queryClient.invalidateQueries({ queryKey: announcementKeys.runs(id) });
    },
  });
};

export const useUploadAudienceUsers = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['announcementsUploadAudienceUsers'],
    mutationFn: ({
      id,
      file,
      mode,
    }: {
      id: string;
      file: Blob;
      mode: AnnouncementAudienceUploadMode;
    }) =>
      contentUploadAnnouncementAudienceUsers(id, {
        // A pasted list arrives as a bare Blob; give it the name the backend expects.
        audience_file:
          file instanceof File ? file : new File([file], 'audience.csv', { type: file.type }),
        mode,
      }),
    onSuccess: (_result, { id }) => {
      invalidateAfterAnnouncementChange(queryClient, id);
      queryClient.invalidateQueries({ queryKey: announcementKeys.audience(id) });
    },
  });
};

/** Dry-run count. Nothing is written, so nothing is invalidated. */
export const usePreviewAudienceCount = () =>
  useMutation({
    mutationKey: ['announcementsPreviewAudienceCount'],
    mutationFn: ({ rule, signal }: { rule: RuleNodeDTO; signal?: AbortSignal }) =>
      announcementsPreviewAudienceCount(rule, signal),
  });
