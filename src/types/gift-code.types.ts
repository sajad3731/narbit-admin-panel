// Gift-code enums. Each is the single source of truth for its values — the
// const object drives chip configs (src/constants/chips.ts), select options
// (src/constants/selects.ts) and schema validation, and the type is derived
// from it. Mirrors the generated-api enum style, so each one can be swapped for
// its generated twin once the gift-code endpoints exist in the OpenAPI spec.

/** The two kinds of gift code, one per tab: a single shared code vs a batch of one-time codes. */
export const GiftCodeKind = {
  FIXED: 'FIXED',
  UNIQUE: 'UNIQUE',
} as const;

export type GiftCodeKind = (typeof GiftCodeKind)[keyof typeof GiftCodeKind];

/** A social code carries a second, human-friendly "equivalent code". */
export const GiftCodeType = {
  DEFAULT: 'DEFAULT',
  SOCIAL: 'SOCIAL',
} as const;

export type GiftCodeType = (typeof GiftCodeType)[keyof typeof GiftCodeType];

export const GiftCodeStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type GiftCodeStatus = (typeof GiftCodeStatus)[keyof typeof GiftCodeStatus];

/** Who the code is offered to. `NEW`/`EXISTING` are narrowed further by a scope. */
export const GiftAudienceType = {
  ALL: 'ALL',
  NEW: 'NEW',
  EXISTING: 'EXISTING',
} as const;

export type GiftAudienceType = (typeof GiftAudienceType)[keyof typeof GiftAudienceType];

/** Scope of a `NEW` audience — every new user, or only those from a UTM campaign. */
export const GiftNewUserScope = {
  ALL_NEW: 'ALL_NEW',
  UTM_CAMPAIGN: 'UTM_CAMPAIGN',
} as const;

export type GiftNewUserScope = (typeof GiftNewUserScope)[keyof typeof GiftNewUserScope];

/** Scope of an `EXISTING` audience — every existing user, or an uploaded list. */
export const GiftExistingUserScope = {
  ALL_EXISTING: 'ALL_EXISTING',
  SPECIFIC: 'SPECIFIC',
} as const;

export type GiftExistingUserScope =
  (typeof GiftExistingUserScope)[keyof typeof GiftExistingUserScope];

export type GiftAudienceScope = GiftNewUserScope | GiftExistingUserScope;

/** What the user has to do before the gift is released. Absent = no action required. */
export const GiftActionType = {
  KYC: 'KYC',
} as const;

export type GiftActionType = (typeof GiftActionType)[keyof typeof GiftActionType];

// ----------------------------------------------------------------------
// Row view-models. These are what the table rows render; a `src/domains/gift`
// mapper will produce them once the endpoints exist, which is why every
// display-formatted field (amounts, caps) is already a string here.

type GiftCodeRowBase = {
  id: string;
  startAt: string;
  endAt: string;
  /** Currency the gift is paid in — the "gift type" / "currency" column. */
  currencyType: string;
  giftAmount: string;
  audience: GiftAudienceType;
  /** Narrows `audience`; `null` when the audience needs no scope (i.e. `ALL`). */
  audienceScope: GiftAudienceScope | null;
  /** Pre-formatted, since the unit differs per code: "100 USDT" vs "100 users". */
  cap: string;
  action: GiftActionType | null;
  status: GiftCodeStatus;
};

export type GiftFixedCodeRow = GiftCodeRowBase & {
  code: string;
  codeType: GiftCodeType;
  /** Only a `SOCIAL` code has one. */
  equivalentCode: string | null;
};

export type GiftUniqueCodeRow = GiftCodeRowBase & {
  /** How many one-time codes this batch generated. */
  codesCount: number;
};
