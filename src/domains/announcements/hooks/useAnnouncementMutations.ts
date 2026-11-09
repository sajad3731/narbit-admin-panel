import type {
  AnnouncementDetailDTO,
  AnnouncementUpdateDTO,
  AnnouncementWriteDTO,
} from '../api/types';
import type {
  UpdateAnnouncementRestInputDTOV1,
  CreateAnnouncementRestInputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  contentCreateAnnouncement,
  contentDeleteAnnouncement,
  contentUpdateAnnouncement,
  contentPublishAnnouncement,
  contentDeactivateAnnouncement,
} from '@/api/generated/api';
import { announcementKeys, invalidateAfterAnnouncementChange } from './internal-invalidations';

// ----------------------------------------------------------------------
// One file for the five writes on the announcement itself — each is the same
// call → invalidate → (detail cache primed with the response) dance.

export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['announcementsCreate'],
    mutationFn: (data: AnnouncementWriteDTO) =>
      contentCreateAnnouncement(
        data as CreateAnnouncementRestInputDTOV1
      ) as Promise<AnnouncementDetailDTO>,
    onSuccess: (detail) => {
      queryClient.setQueryData(announcementKeys.detail(detail.announcement_uuid), detail);
      invalidateAfterAnnouncementChange(queryClient);
    },
  });
};

export const useUpdateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['announcementsUpdate'],
    mutationFn: ({ id, data }: { id: string; data: AnnouncementUpdateDTO }) =>
      contentUpdateAnnouncement(
        id,
        data as UpdateAnnouncementRestInputDTOV1
      ) as Promise<AnnouncementDetailDTO>,
    onSuccess: (detail) => {
      queryClient.setQueryData(announcementKeys.detail(detail.announcement_uuid), detail);
      invalidateAfterAnnouncementChange(queryClient);
      queryClient.invalidateQueries({ queryKey: announcementKeys.runs(detail.announcement_uuid) });
    },
  });
};

const useStatusMutation = (
  key: string,
  call: typeof contentPublishAnnouncement | typeof contentDeactivateAnnouncement
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [key],
    mutationFn: ({ id }: { id: string }) => call(id) as Promise<AnnouncementDetailDTO>,
    onSuccess: (detail) => {
      queryClient.setQueryData(announcementKeys.detail(detail.announcement_uuid), detail);
      invalidateAfterAnnouncementChange(queryClient);
    },
  });
};

export const usePublishAnnouncement = () =>
  useStatusMutation('announcementsPublish', contentPublishAnnouncement);

export const useDeactivateAnnouncement = () =>
  useStatusMutation('announcementsDeactivate', contentDeactivateAnnouncement);

export const useDeleteAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['announcementsDelete'],
    mutationFn: ({ id }: { id: string }) => contentDeleteAnnouncement(id).then(() => undefined),
    onSuccess: (_data, { id }) => {
      queryClient.removeQueries({ queryKey: announcementKeys.detail(id) });
      invalidateAfterAnnouncementChange(queryClient);
    },
  });
};
