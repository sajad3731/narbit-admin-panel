/** The invitees list's KYC filter — UI state, mapped onto the endpoint's `is_authed`. */
export const INVITEES_FILTER = {
  ALL: 'ALL',
  AUTHED: 'AUTHED',
  NOT_AUTHED: 'NOT_AUTHED',
} as const;

export type InviteesFilterValue = (typeof INVITEES_FILTER)[keyof typeof INVITEES_FILTER];

/** `undefined` asks for every invitee; `true` / `false` for those above / at the basic level. */
export const inviteesFilterToIsAuthed = (value: InviteesFilterValue): boolean | undefined =>
  value === INVITEES_FILTER.ALL ? undefined : value === INVITEES_FILTER.AUTHED;
