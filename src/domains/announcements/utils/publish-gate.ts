import type {
  AnnouncementStatusType,
  AnnouncementAudienceType,
  AnnouncementAudienceStatusType,
} from '../api/types';

// ----------------------------------------------------------------------
// Why Publish is not available right now — one answer for the list row and the
// editor, so both disable the button for the same reason and say the same
// thing. Mirrors the backend's publish preconditions (V-09, V-36); the server
// remains the judge.

export type PublishBlocker =
  | 'not-publishable-status'
  | 'unsaved-changes'
  | 'audience-resolving'
  | 'audience-stale'
  | 'audience-never-resolved'
  | 'audience-failed'
  | 'audience-empty';

export interface PublishGateInput {
  status: AnnouncementStatusType;
  audienceType: AnnouncementAudienceType;
  audienceStatus: AnnouncementAudienceStatusType | null;
  audienceResolvedAt: string | null;
  audienceCount: number | null;
  /** Editor only: publish acts on the stored version, not the form. */
  hasUnsavedChanges?: boolean;
}

export const PUBLISHABLE_STATUSES: AnnouncementStatusType[] = ['DRAFT', 'INACTIVE'];

export function getPublishBlocker(input: PublishGateInput): PublishBlocker | null {
  if (!PUBLISHABLE_STATUSES.includes(input.status)) return 'not-publishable-status';
  if (input.hasUnsavedChanges) return 'unsaved-changes';

  if (input.audienceType === 'RULE') {
    if (input.audienceStatus === 'PENDING' || input.audienceStatus === 'RUNNING') {
      return 'audience-resolving';
    }
    if (input.audienceStatus === 'STALE') return 'audience-stale';
    if (!input.audienceResolvedAt) return 'audience-never-resolved';
    if (input.audienceStatus === 'FAILED') return 'audience-failed';
  }

  if (input.audienceType === 'SPECIFIC_USERS' && !input.audienceCount) return 'audience-empty';

  return null;
}
