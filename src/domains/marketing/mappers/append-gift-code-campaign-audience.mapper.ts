import type {
  AppendGiftCodeCampaignAudienceOutputDTOV1,
  UnresolvedAudienceAppendRowOutputDTOV1,
} from '@/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedUnresolvedAudienceAppendRow {
  row: number;
  /** The user_uuid or phone number as it appeared in the CSV. */
  identifier: string | null;
  reason: string;
}

const mapUnresolvedAudienceAppendRow = (
  row: UnresolvedAudienceAppendRowOutputDTOV1
): MappedUnresolvedAudienceAppendRow => ({
  row: row.row,
  identifier: row.identifier ?? null,
  reason: row.reason,
});

export interface MappedAppendGiftCodeCampaignAudience {
  addedCount: number;
  skippedDuplicateCount: number;
  unresolvedRows: MappedUnresolvedAudienceAppendRow[];
}

export const mapAppendGiftCodeCampaignAudience = (
  output: AppendGiftCodeCampaignAudienceOutputDTOV1
): MappedAppendGiftCodeCampaignAudience => ({
  addedCount: output.added_count,
  skippedDuplicateCount: output.skipped_duplicate_count,
  unresolvedRows: output.unresolved_rows?.map(mapUnresolvedAudienceAppendRow) ?? [],
});
