import type {
  AnnouncementListItemOutputDTOV1,
  AnnouncementDetailOutputDTOV1,
  AnnouncementCatalogOutputDTOV1,
  UpdateAnnouncementRestInputDTOV1,
  CreateAnnouncementRestInputDTOV1,
  ContentSearchAnnouncementsParams,
  AnnouncementRuleCatalogOutputDTOV1,
  UploadAnnouncementAudienceOutputDTOV1,
  AnnouncementAudienceRunOutputDTOV1,
  AnnouncementRuleCatalogItemOutputDTOV1,
  AnnouncementRuleCatalogParamOutputDTOV1,
} from '@/api/generated/api';

// ----------------------------------------------------------------------
// Announcement admin API contract — aliases over the Orval output
// (`yarn gen:api`), under the names the domain already uses.
//
// The one hand-written shape is the rule tree: the builder works with fields
// and operators read from `GET /announcements/rule-catalog` at runtime, so it
// keeps them as plain strings instead of the generated closed enums.

export {
  SortOrderType,
  AnnouncementType,
  AnnouncementIconType,
  AnnouncementStatusType,
  AnnouncementCommandType,
  AnnouncementVariantType,
  AnnouncementAudienceType,
  AnnouncementPlacementType,
  AnnouncementActionStyleType,
  AnnouncementRouteScopeType,
  AnnouncementAudienceStatusType,
  AnnouncementAudienceRunStatusType,
  AnnouncementDisplayFrequencyType,
  AnnouncementSortFieldType as AnnouncementSortField,
  BodyContentUploadAnnouncementAudienceUsersMode as AnnouncementAudienceUploadMode,
} from '@/api/generated/api';

// ----------------------------------------------------------------------
// Rule tree (spec §3.1, schema version 1)

export type RuleLeafValue = string | number | boolean | Array<string | number | boolean>;

/** One `otc_trade` market filter entry (catalog value type `MARKET`). */
export interface RuleMarketDTO {
  base_currency_type: string;
  quote_currency_type: string;
}

/** A `params` value: scalar, list (`multi` params) or a list of markets. */
export type RuleParamValue = string | number | boolean | string[] | RuleMarketDTO[];

export interface RuleLeafDTO {
  field: string;
  operator: string;
  value: RuleLeafValue;
  params?: Record<string, RuleParamValue>;
}

export interface RuleGroupDTO {
  op: 'AND' | 'OR';
  children: RuleNodeDTO[];
}

export interface RuleNotDTO {
  op: 'NOT';
  child: RuleNodeDTO;
}

export type RuleNodeDTO = RuleGroupDTO | RuleNotDTO | RuleLeafDTO;

type WithRuleNode<T> = Omit<T, 'audience_rule'> & { audience_rule?: RuleNodeDTO | null };

/**
 * `audience_auto_refresh` (round 2): the hourly scheduler refreshes a RULE
 * audience while it is on. Declared here until the next `yarn gen:api`.
 */
type WithAutoRefresh<T> = T & { audience_auto_refresh?: boolean };

// ----------------------------------------------------------------------

export type AnnouncementWriteDTO = WithAutoRefresh<WithRuleNode<CreateAnnouncementRestInputDTOV1>>;

export type AnnouncementUpdateDTO = WithAutoRefresh<WithRuleNode<UpdateAnnouncementRestInputDTOV1>>;

/**
 * `image_url` is the stored image's public URL, returned by `GET /announcements/{uuid}`.
 * Declared here until the next `yarn gen:api` picks it up.
 */
export type AnnouncementDetailDTO = WithAutoRefresh<WithRuleNode<AnnouncementDetailOutputDTOV1>> & {
  image_url?: string | null;
};

/** `POST /announcements/images` — not in the OpenAPI spec yet, hence hand-written. */
export interface AnnouncementImageUploadDTO {
  image_file_uuid: string;
  url: string;
  mime_type: string;
  size_bytes: number;
}

export type AnnouncementListItemDTO = AnnouncementListItemOutputDTOV1;

export type SearchAnnouncementsParams = ContentSearchAnnouncementsParams;

export type AudienceUploadResultDTO = UploadAnnouncementAudienceOutputDTOV1;

export type AnnouncementCatalogDTO = AnnouncementCatalogOutputDTOV1;

// ----------------------------------------------------------------------
// Round 2 (admin endpoint spec AN-10, AN-13, AN-16) — hand-written until the
// backend that serves them is deployed and `yarn gen:api` picks them up.

export type AnnouncementAudienceRunTriggerType = 'MANUAL' | 'PUBLISH' | 'SCHEDULER';

/** `requested_by_admin` is null for runs the scheduler started. */
export type AudienceRunDTO = Omit<AnnouncementAudienceRunOutputDTOV1, 'requested_by_admin'> & {
  trigger_type?: AnnouncementAudienceRunTriggerType;
  requested_by_admin?: string | null;
};

/** `null`, `""` and `[]` count as absent; the server applies `default`, never `suggested`. */
export type RuleCatalogParamDTO = Omit<AnnouncementRuleCatalogParamOutputDTOV1, 'value_type'> & {
  value_type: string;
  multi?: boolean;
  default?: unknown;
  suggested?: unknown;
  /** Accepted only with these `params.metric` values; null = any metric. */
  metrics?: string[] | null;
  /** Accepted only while another param has this value. */
  only_when?: { param: string; value: string } | null;
  min_value?: number | null;
  max_value?: number | null;
};

export type RuleCatalogItemDTO = Omit<
  AnnouncementRuleCatalogItemOutputDTOV1,
  'field' | 'value_type' | 'params'
> & {
  /** Field ids are read from the catalog at runtime, not from the generated enum. */
  field: string;
  value_type: string;
  params: RuleCatalogParamDTO[];
  /** With this metric, the named list param must hold exactly one value. */
  single_value_params?: Record<string, string>;
  /** `created_from`/`created_to` or `created_within_days`, never both forms. */
  date_filter?: boolean;
};

export type RuleCatalogDTO = Omit<AnnouncementRuleCatalogOutputDTOV1, 'items'> & {
  items: RuleCatalogItemDTO[];
};

export interface CampaignOptionDTO {
  campaign_uuid: string;
  name: string;
  campaign_type: string;
  started_at: string;
  ended_at: string;
}

export interface CampaignOptionsDTO {
  items: CampaignOptionDTO[];
}
