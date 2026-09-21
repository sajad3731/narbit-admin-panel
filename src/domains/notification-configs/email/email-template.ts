// ----------------------------------------------------------------------------- //
// The email notification template model — the 15 designs are one layout filled
// in 15 different ways, so everything that varies between them lives here.
//
// Spec: docs/email-notification-templates.md — §3.2 (the per-template fields),
// §4 (the template inventory), §8 (asset hosting).
// ----------------------------------------------------------------------------- //

/**
 * The one deployment value every image path resolves against. Verified against
 * the published bucket on 2026-09-21: all 29 assets return 200 and are
 * byte-identical to `docs/email/cdn/`.
 *
 * The bucket holds that folder's CONTENTS rather than a `cdn/` directory, so the
 * base URL ends at `media/static` and the short paths hang directly off it —
 * `cdn/logo.png` is a 404, `logo.png` is the file. Spec §8.
 */
export const EMAIL_ASSETS_BASE_URL =
  'https://storage.example.com/narbitprodpub/media/static';

/**
 * Which badge the hero illustration carries. Not a generated enum — the backend
 * column does not exist yet (see `EMAIL_TEMPLATE_FIELDS_SUPPORTED`); shaped like
 * the generated ones so it can be swapped for the real export in one import.
 *
 * The hero gradient is brand orange in every variant, success and error alike —
 * only the small badge changes, and that badge is baked into the illustration.
 * So this drives nothing at render time beyond naming the file (spec §3.2.1).
 */
export const EmailTemplateVariant = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
} as const;

export type EmailTemplateVariant = (typeof EmailTemplateVariant)[keyof typeof EmailTemplateVariant];

/**
 * The OTP template, the one genuine exception in the inventory: no rows, no body
 * at all, and its code rendered in a tinted pill inside the hero rather than as
 * content. The form keys the `code` field and the empty body off this (§3.2, §4).
 */
export const OTP_HERO_URL = 'hero/hero-otp.jpg';

export type EmailHeroOption = {
  /** Stored value — a short path relative to `EMAIL_ASSETS_BASE_URL`. */
  value: string;
  /** Translation key under `email-template.heroes`. */
  labelKey: string;
  /** The variant this frame carries in the design. Selecting a hero fills it in. */
  variant: EmailTemplateVariant;
};

/**
 * All 15 frames, in the order of spec §4. The illustration differs per template,
 * not per variant — wallet for deposit and withdraw, shield for KYC, card for
 * bank account — which is why it is picked here rather than derived from
 * `variant`.
 */
export const EMAIL_HERO_OPTIONS: EmailHeroOption[] = [
  {
    value: 'hero/hero-deposit-success.jpg',
    labelKey: 'deposit-success',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-deposit-failed.jpg',
    labelKey: 'deposit-failed',
    variant: EmailTemplateVariant.ERROR,
  },
  {
    value: 'hero/hero-withdraw-success.jpg',
    labelKey: 'withdraw-success',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-withdraw-failed.jpg',
    labelKey: 'withdraw-failed',
    variant: EmailTemplateVariant.ERROR,
  },
  {
    value: 'hero/hero-login-success.jpg',
    labelKey: 'login-success',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-login-failed.jpg',
    labelKey: 'login-failed',
    variant: EmailTemplateVariant.ERROR,
  },
  {
    value: 'hero/hero-kyc-approved.jpg',
    labelKey: 'kyc-approved',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-kyc-rejected.jpg',
    labelKey: 'kyc-rejected',
    variant: EmailTemplateVariant.ERROR,
  },
  {
    value: 'hero/hero-2fa-enabled.jpg',
    labelKey: '2fa-enabled',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-password-changed.jpg',
    labelKey: 'password-changed',
    variant: EmailTemplateVariant.INFO,
  },
  {
    value: 'hero/hero-trade-success.jpg',
    labelKey: 'trade-success',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-email-verified.jpg',
    labelKey: 'email-verified',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-bank-added.jpg',
    labelKey: 'bank-added',
    variant: EmailTemplateVariant.SUCCESS,
  },
  {
    value: 'hero/hero-bank-removed.jpg',
    labelKey: 'bank-removed',
    variant: EmailTemplateVariant.INFO,
  },
  { value: OTP_HERO_URL, labelKey: 'otp', variant: EmailTemplateVariant.INFO },
];

/**
 * Turns a stored short path into the absolute URL a mail client can fetch.
 * Mirrors the shell's `asset()` macro: a value already carrying `//` is a full
 * URL and passes through untouched, so a single asset can be overridden without
 * moving the base. An empty path yields an empty string — every image in the
 * shell sits behind a fallback, so a missing asset never breaks a send (§8a).
 */
export const resolveEmailAssetUrl = (path?: string | null): string => {
  const value = path?.trim();
  if (!value) return '';
  if (value.includes('//')) return value;
  return `${EMAIL_ASSETS_BASE_URL}/${value.replace(/^\/+/, '')}`;
};

/**
 * The five columns spec §5.4 adds to the email notification config, in the
 * API's own naming. Declared here rather than imported from `@/api/generated`
 * because the generator has not seen them yet — when the Backend Lead lands the
 * columns this type is deleted and the generated DTO is intersected instead.
 */
export type EmailTemplateFieldsDTOV1 = {
  /** Hero headline. Sits over the gradient, so it cannot come from markdown. */
  title?: string | null;
  /** Hero sub-line. Absent in 2FA-enabled and OTP. */
  subtitle?: string | null;
  /** OTP only — renders in a tinted pill inside the hero, under the title. */
  code?: string | null;
  variant?: EmailTemplateVariant | null;
  /** Short path, e.g. `hero/hero-otp.jpg`, resolved against the assets base URL. */
  hero_url?: string | null;
};

/**
 * Whether the API accepts the five template columns of spec §5.4 — `title`,
 * `subtitle`, `code`, `variant`, `hero_url`.
 *
 * It does not yet: `EmailConfigOutputDTOV1` and both input DTOs carry only
 * `subject`, `message`, `is_html` and `status_type`. Until the Backend Lead lands
 * the columns, the form collects these fields and the mappers build the payload
 * in full, but the half that would carry them is withheld at the request
 * boundary — see `withSupportedEmailFields` below.
 *
 * Flipping this to `true` is the whole of the wiring-up: the payload shape does
 * not change.
 */
export const EMAIL_TEMPLATE_FIELDS_SUPPORTED = false;

/** The five keys `EMAIL_TEMPLATE_FIELDS_SUPPORTED` governs. */
const TEMPLATE_FIELD_KEYS = ['title', 'subtitle', 'code', 'variant', 'hero_url'] as const;

/**
 * The seam between the payload the spec calls for and the request the API can
 * take today.
 *
 * The mappers build the §5.4 payload in full. While the columns are missing this
 * strips them back off — sending keys the DTO does not declare would be rejected
 * or silently dropped, and either way it would hide whether the rest saved — and
 * prints what was withheld in development so the shape can be checked against
 * the spec. The supported half (`subject`, `message`, `is_html`, `status_type`)
 * goes to the API untouched, so the editor keeps working while the backend
 * catches up.
 *
 * Deleting this function and its call sites is the whole of the wiring-up.
 */
export const withSupportedEmailFields = <T extends Record<string, any>>(payload: T): T => {
  if (EMAIL_TEMPLATE_FIELDS_SUPPORTED) return payload;

  const supported = { ...payload };
  const withheld: Record<string, any> = {};

  TEMPLATE_FIELD_KEYS.forEach((key) => {
    if (key in supported) {
      withheld[key] = supported[key];
      delete supported[key];
    }
  });

  if (import.meta.env.DEV) {
    console.info('[email template] prepared, submission mocked:', withheld, 'sent:', supported);
  }

  return supported as T;
};
