// Domain composite roles created by the backend's scripts/sync-roles.py: `admin:{tag}`.
// A user holding a composite also receives every granular `{tag}:{method}:{slug}`
// role in their token (Keycloak expands composites), so domain checks below accept
// either the composite or any matching granular role.
//
// NOTE: there is no super-admin role in this scheme. `admin:admin` is the composite
// for the *admin* domain (ui-component-configs, app-configs, files), not god-mode.
// A super-user simply holds every `admin:{tag}` composite.

export const DOMAIN = {
  otc: 'admin:otc',
  fiat: 'admin:fiat',
  user: 'admin:user',
  content: 'admin:content',
  price: 'admin:price',
  ledger: 'admin:ledger',
  notification: 'admin:notification',
  admin: 'admin:admin',
} as const;

export type Domain = keyof typeof DOMAIN;

const READ_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
const WRITE_METHODS = ['post', 'put', 'patch', 'delete'] as const;

// Match granular roles by their `{domain}:{method}:` prefix so we never accidentally
// match another domain's composite (e.g. `admin:otc` when checking the `admin` domain).
const hasGranular = (roles: string[], domain: Domain, methods: readonly string[]): boolean =>
  roles.some((r) => methods.some((m) => r.startsWith(`${domain}:${m}:`)));

/** Routing-level: can the user see anything in this domain? */
export const hasDomainRead = (roles: string[], domain: Domain): boolean =>
  roles.includes(DOMAIN[domain]) || hasGranular(roles, domain, READ_METHODS);

/** Element-level fallback: does the user hold any mutating role in this domain? */
export const hasDomainWrite = (roles: string[], domain: Domain): boolean =>
  roles.includes(DOMAIN[domain]) || hasGranular(roles, domain, WRITE_METHODS);

// ---------------------------------------------------------------------------
// Back-compat shims for existing OTC / inventory pages. Prefer hasDomainRead/
// hasDomainWrite (or useRoles().canReadDomain / canWriteDomain) in new code.

export const hasOtcRead = (roles: string[]): boolean => hasDomainRead(roles, 'otc');
export const hasOtcWrite = (roles: string[]): boolean => hasDomainWrite(roles, 'otc');

export const OTC_READ_ROLES = [DOMAIN.otc] as const;
