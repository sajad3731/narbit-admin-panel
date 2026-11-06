import type { AxiosProgressEvent } from 'axios';
import type { RuleNodeDTO, CampaignOptionsDTO, AnnouncementImageUploadDTO } from './types';
import type {
  PreviewAnnouncementAudienceOutputDTOV1,
  PreviewAnnouncementAudienceRestInputDTOV1,
} from '@/api/generated/api';

import { axiosInstance } from '@/api/client/axios';

// ----------------------------------------------------------------------
// Every other announcement call is the generated `content*` function from
// `@/api/generated/api`. The dry-run stays here only because the generated
// function cannot carry a request timeout; the image upload because it is not
// in the OpenAPI spec yet and needs upload progress; the campaign options
// because the backend serving them is not in the OpenAPI spec yet either.

/**
 * The dry-run is synchronous on the backend with its own timeout (OQ-4). The
 * client gives up a little later so a hung connection still ends in the
 * timeout message instead of a spinner that never stops.
 */
export const PREVIEW_COUNT_TIMEOUT_MS = 30_000;

/** The builder keeps catalog-driven strings; the backend validates them. */
export const toApiRule = (rule: RuleNodeDTO) =>
  rule as PreviewAnnouncementAudienceRestInputDTOV1['audience_rule'];

export const announcementsPreviewAudienceCount = (
  audience_rule: RuleNodeDTO,
  signal?: AbortSignal
) =>
  axiosInstance<PreviewAnnouncementAudienceOutputDTOV1>({
    url: `/api/v1/admin/announcements/audience/preview-count`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: {
      audience_rule: toApiRule(audience_rule),
    } satisfies PreviewAnnouncementAudienceRestInputDTOV1,
    timeout: PREVIEW_COUNT_TIMEOUT_MS,
    signal,
  });

// ----------------------------------------------------------------------

export interface AnnouncementImageUploadInput {
  image: File;
  alt_text?: string;
}

export const announcementsUploadImage = (
  { image, alt_text }: AnnouncementImageUploadInput,
  options: { onUploadProgress?: (event: AxiosProgressEvent) => void; signal?: AbortSignal } = {}
) => {
  const formData = new FormData();
  formData.append('image', image);
  if (alt_text?.trim()) formData.append('alt_text', alt_text.trim());

  return axiosInstance<AnnouncementImageUploadDTO>({
    url: `/api/v1/admin/announcements/images`,
    method: 'POST',
    data: formData,
    ...options,
  });
};

// ----------------------------------------------------------------------

/** AN-16: ACTIVE campaigns running now, for the `campaign_membership` picker. */
export const announcementsGetCampaignOptions = (signal?: AbortSignal) =>
  axiosInstance<CampaignOptionsDTO>({
    url: `/api/v1/admin/announcements/rule-catalog/campaign-options`,
    method: 'GET',
    signal,
  });
