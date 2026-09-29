import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------
// The market wizard is one flow that writes to two different resources: the
// market config, then its price provision — and the provision write picks
// create-or-update at submit time from what already exists for the pair.
// Guarding the entry point on the market-config write alone let a
// partially-authorised role open the wizard, save the market, and then fail on
// the provision — leaving a market behind with no provision. Both branches of
// the provision write are listed here so the flow is offered only to a role
// that can finish it, whichever branch it takes.

const PROVISION_WRITES = [
  PERM.priceCreateMarketProvision,
  PERM.priceUpdateMarketProvision,
] as const;

/** Everything `pages/configs/markets/create` writes on submit. */
export const MARKET_CREATE_PERMS = [PERM.otcCreateOtcMarketConfig, ...PROVISION_WRITES];

/** Everything `pages/configs/markets/edit` writes on submit. */
export const MARKET_EDIT_PERMS = [PERM.otcUpdateOtcMarketConfig, ...PROVISION_WRITES];
