# Email notification templates — handover

Current state of the email template section as of **2026-10-06**: what exists, where it lives, how
to run it, what is still blocked, and the traps that have already cost time. Read this first.

- **Design rationale and backend contract:** [`../email-notification-templates.md`](../email-notification-templates.md)
  (the "spec"; section numbers below refer to it).
- **Hosting handover for DevOps:** [`cdn/README.md`](cdn/README.md).
- **Design source:** Figma "Email Templates", `Templates` section, 15 frames
  (`Ipvfcju1ptNLqunmDLRfWQ`, node `34-490`).

---

## 1. Status at a glance

| Area | State |
|---|---|
| Shell (`base.html.j2`) | **Done.** Header, hero, body slot, footer, all CSS, mobile breakpoint, Outlook guards. Sendable today. |
| Reference pipeline (`render_reference.py`) | **Done.** All five steps of spec §5.1 plus the text/plain part, 15 templates + a hostile-input probe. |
| Assets | **Done on dev.** All 29 files live on the dev bucket, byte-identical to `cdn/`. No `Cache-Control`, no font CORS, no production URL yet. |
| Admin panel | **Done for all five hero fields** (`title`, `subtitle`, `code`, `variant`, `hero_url`). Editor follows the stored body format; new configs are still HTML. |
| Backend send path | **Not started on our side.** The backend must reimplement §5.1. The live dispatcher uses `str.format`, which conflicts with the contract (§8 below). |
| Per-event variable names | **Unknown.** Every `{TOKEN}` in the samples is a guess (§8 below). |
| Seeding the 15 templates | Not started (spec §9 phase 6). Blocked on the variable names and the event mapping. |
| Preview endpoint + iframe | Not started (spec §6, §9 phase 5). |
| Client testing (Litmus, Outlook 365, Gmail Android) | Not started (spec §9 phase 7). |

---

## 2. The model in one paragraph

All 15 emails are **one layout**. The shell (header, hero frame, footer, every style) is code and
never editable from the panel. Each template config supplies a subject, a hero title, optional
subtitle, optional OTP `code`, a `hero_url` illustration, a `variant` (authoring metadata only), and
a **body** — the label/value rows plus any free text — written in the panel editor. At send time the
backend turns the body into HTML, substitutes runtime `{TOKEN}` values, renders the shell around it
with Jinja2, inlines the CSS, and sends `multipart/alternative` with a text part built from the
body's markdown source.

```
Header   logo · nav links · dark "داشبورد" pill        ← shell, global settings
Hero     title / subtitle / code  +  illustration      ← per-template fields
Body     markdown: GFM table rows + free text          ← the editable slot (`message`)
Footer   contact · address · hours · app · social      ← shell, global settings
```

---

## 3. File map

### `docs/email/` (this folder)

| Path | Tracked | What it is |
|---|---|---|
| `README.md` | yes | This handover. |
| `base.html.j2` | yes | **The shell.** Hand this to the backend as-is. Its header comment documents the full render context. |
| `render_reference.py` | yes | Executable definition of spec §5.1. Writes `preview-*.html` + `preview-*.txt`. |
| `optimize_assets.py` | yes | Re-encodes `assets/masters/hero/*.png` → `cdn/hero/*.jpg` (q82, 4:4:4). `--check` writes nothing. |
| `requirements.txt` | yes | jinja2, markdown-it-py, premailer, pillow. Preview tooling only — the app imports none of it. |
| `index.html` | yes | **Visual check.** All 15 + the probe side by side, 375 / 600 / 720 width switcher. Needs HTTP. |
| `_harness.html`, `_hero-audit.html` | yes | Scratch harnesses: deposit-success at 375/430, and all heroes at 375. |
| `cdn/` | yes | **The upload folder** — 29 files, publish as-is. Own README. |
| `assets/` | yes | Never published: lossless hero masters, `logo.svg` (design reference only), `logo@3x.png` (bare mark). |
| `preview-*.html`, `preview-*.txt` | **no** (gitignored) | Generated output. Relative asset URLs — browser previews, not sendable mail. |
| `.venv/`, `__pycache__/` | **no** (gitignored) | Local Python env. `__pycache__` was tracked until 2026-10-06. |
| `cdn.zip` | **no** (`*.zip`) | Old export of `cdn/`. Not needed. |

### Admin panel

| Path | Role |
|---|---|
| `src/pages/notifications/components/modal/forms/email-form.tsx` | The email tab: switch, subject, hero fields, variant + hero selects, body editor. |
| `src/pages/notifications/components/modal/hooks/useEmailChannel.tsx` | Form wiring: fetch, `form.reset` from the record, create/update mutations, `canCreate`. Decides `isHtml`. |
| `src/pages/notifications/components/modal/schema.ts` | `getEmailFormSchema` — what is required while the channel is active. |
| `src/pages/notifications/components/modal/index.tsx` | Shared modal for all five channels: dirty tracking, `cleanEmptyParams`, `Promise.allSettled` save, linking new channel ids to the parent config. |
| `src/domains/notification-configs/email/mappers/*.ts` | Read / create / update mappers. |
| `src/domains/notification-configs/email/hooks/*.ts` | `useNotificationConfigsEmail` (GET), create (POST), update (PUT `/api/v1/admin/notification-configs/email/{uuid}`). |
| `src/constants/selects.ts` | `EMAIL_HERO` (15 short paths) and `EMAIL_VARIANT` (from the generated enum). |
| `src/locales/langs/{en,fa}/common.json` | `email-subject`, `hero-*`, `email-variant*`, `email-hero.*` keys. |
| `src/pages/notifications/permissions.ts` | `NOTIFICATION_CHANNEL_WRITE_PERMS` — save is offered only to a role that can write all five channels. Email adds no extra permission. |
| `src/components/editor/` | The TipTap editor. `format` prop picks HTML vs markdown storage; `utils.ts` has `isHtmlContent`, `isEditorContentEmpty`, `htmlToPlainText`. |
| `generated-api.ts` (repo root) | Orval output. `EmailVariantType`, `CreateEmailConfigRestInputDTOV1`, `UpdateEmailConfigRestInputDTOV1`, `EmailConfigOutputDTOV1`, `TemplateVariable`, `NotificationType`. |

---

## 4. Data model

### Per-template (email config row)

| Field | API type | Panel rule | Shell behaviour |
|---|---|---|---|
| `subject` | `string \| null` | optional | `<title>` and preheader fallback. |
| `message` | `string` (required by DTO) | required while active | The body slot. HTML today, markdown target. |
| `is_html` | `boolean` (API default **false**) | derived — see §5 | Tells the backend how to read `message`. |
| `title` | `string \| null` | **required while active** | Rendered unconditionally — empty means a blank headline. |
| `subtitle` | `string \| null` | optional | Skipped when empty. |
| `code` | `string \| null` | optional, always shown | OTP pill under the title. Holds a token like `{OTP_CODE}`. |
| `variant` | `SUCCESS \| ERROR \| INFO \| null` | **required while active** | Drives **nothing**. Badge is baked into the JPG (spec §5.4.1). |
| `hero_url` | `string \| null` | optional, clearable | Short path, e.g. `hero/hero-otp.jpg`. Empty → flat hero + white disc. |
| `status_type` | activation enum | the switch | — |

### Global settings (one record, spec §3.1) — **not built anywhere yet**

`brand_name`, `logo_url`, `nav_links[]`, `dashboard_cta`, `support_phone`, `support_email`,
`address`, `hours_note`, `app_links[]`, `social_links[]`, `icons{phone,mail,address,hours}`,
`security_note`. Lists are ordered right-to-left (index 0 renders rightmost). There is no API or
panel page for this record; `render_reference.py` `SETTINGS` holds placeholder values
(`narbit.example` URLs are fake).

### Deployment value

`assets_base_url` — the published `cdn/` origin. Every image field is a short path resolved against
it; a field containing `//` passes through as a full URL. With no base, every image falls back and
the email still sends.

---

## 5. Admin panel behaviour

- **Visibility.** All fields render only while the activation switch is on. Validation runs only
  then too (`superRefine` returns early when `status` is false).
- **Editor format follows the record.** `useEmailChannel` sets `isHtml` to
  `(is_html ?? true) || isHtmlContent(message) || isEditorContentEmpty(message)`. So: HTML bodies
  (even mis-flagged `false`, which the API default produces) and empty bodies edit as HTML; a body
  stored as markdown with `is_html: false` edits as markdown. The editor is keyed on the format,
  because TipTap fixes extensions and parser at mount. The flag sent back therefore always matches
  what the editor wrote. New configs default to HTML.
- **Hero select.** 15 fixed options from `EMAIL_HERO`. A stored value outside them (a versioned
  re-export like `hero/hero-otp.v2.jpg`, or a full URL) is added as an extra option so it stays
  visible and selectable. To add a new illustration permanently, add it to `EMAIL_HERO` and both
  locale files.
- **Variant select.** Built from the generated enum, so it sends upper-case.
- **Save flow** (shared modal): only dirty channels are written; each goes through
  `cleanEmptyParams` (drops `''`, `null`, `undefined`); update if the channel has an id, create if
  `canCreate` (body non-empty). Failures become one warning toast; successes still save.
- **Clearing a field.** Because `cleanEmptyParams` strips `''`, the **update** mapper sends `null`
  for `subject`, `title`, `subtitle`, `code`, `hero_url`, `variant` when absent, so clearing works
  whether the backend treats PUT as full replace or partial update. The create mapper does not need
  this.
- **Naming.** The four hero fields and `variant` use API names. `id`, `status`, `isHtml` stay on the
  legacy renamed shape on purpose — the shared modal reads `values.id` for all five channels; that
  migration is its own pass.
- **Variables bar.** Comes from the parent config's `notification_type_meta.variables` (runtime,
  per notification type). Only the body editor has chips; `title`, `subtitle`, `code` are plain text
  inputs — type the token by hand (`{OTP_CODE}`).

---

## 6. Running the tooling

One-time setup, from the repo root:

```bash
python3 -m venv docs/email/.venv
```

```bash
docs/email/.venv/bin/pip install -r docs/email/requirements.txt
```

Render all previews (writes `preview-*.html` and `preview-*.txt` beside the script):

```bash
cd docs/email && ./.venv/bin/python render_reference.py
```

View them side by side — `index.html` uses iframes, so it must be served over HTTP:

```bash
python3 -m http.server 4173 --directory docs/email
```

Then open `http://localhost:4173/`. A single `preview-*.html` also opens from disk.

**Previews that will be SENT** (Gmail, Litmus, mail-tester) need absolute URLs. Regenerate with the
published origin, send, then regenerate with the defaults so `index.html` works again:

```bash
cd docs/email && EMAIL_ASSETS_BASE_URL=https://storage.example.com/devnarpublic/media/static/cdn ./.venv/bin/python render_reference.py
```

`EMAIL_FONT_URL` overrides the font the same way; set it empty to drop `@font-face`.

Re-encode heroes after a master changes (then publish under a **new** name — never overwrite):

```bash
cd docs/email && ./.venv/bin/python optimize_assets.py --check
```

Check all 29 hosted files: see the loop in `cdn/README.md` §6.

---

## 7. Assets and hosting

- **Dev base URL:** `https://storage.example.com/devnarpublic/media/static/cdn`
- **Checked 2026-10-06:** all 29 return 200, byte-identical to `cdn/`, correct `Content-Type`, no
  redirect, no `Set-Cookie`. Heroes and font uploaded 2026-09-28 (they 404'd from 2026-08-17).
- **Outstanding with DevOps:** no `Cache-Control` (want `public, max-age=31536000, immutable`); no
  `Access-Control-Allow-Origin` on the woff2, so Apple Mail cannot load IRANYekanX; **production
  bucket URL unknown** — never send production mail against `devnarpublic`.
- Heroes are JPEG (600×400, @2x, ~13 KB each), everything else PNG. ~42 KB of images per email.
- **Never link SVG** (`assets/logo.svg`): Outlook, Gmail and Yahoo do not render it.
- **Versioning rule:** never overwrite a published image; publish `name.v2.jpg` and update the
  template's `hero_url`. Delivered mail keeps pointing at the old URL forever.

---

## 8. Open backend gaps — what blocks seeding and sending

Raise these with the Backend Lead before anyone seeds templates.

1. **Per-event variable names are unknown.** `TemplateVariable` is typed `{ name, description }`;
   the names exist only at runtime in `notification_type_meta.variables` of
   `GET /api/v1/admin/notification-configs` (401 without a session) or in the backend's
   `NotificationMeta` registry. The full openapi.json contains none. **All 15 tokens used in
   `render_reference.py` and spec §3.2 — `{AMOUNT}`, `{CREATED_AT}`, `{TRACKING_CODE}`, `{FEE}`,
   `{DEST_ACCOUNT}`, `{DEVICE}`, `{BROWSER}`, `{LOCATION}`, `{REJECT_REASON}`, `{PAID}`,
   `{RECEIVED}`, `{BANK}`, `{CARD_NUMBER}`, `{IBAN}`, `{OTP_CODE}` — were invented from the Figma row
   labels.** Never treat them as contract.
2. **The dispatcher uses `str.format(**notification.metadata)`** (per the `TemplateVariable`
   docstring). Four conflicts with spec §5.1:
   - missing key → `KeyError`, where the contract leaves `{FOO}` visible;
   - a literal `{` or `}` in admin copy → `ValueError`;
   - `{a.b}`, `{a[0]}`, `{a!r}`, `{a:>10}` are live format syntax the editor happily accepts;
   - names are Python kwargs, so probably lower snake_case, while `TOKEN_RE` matches only
     `[A-Z0-9_]+`. If the names are lower-case, `TOKEN_RE` / `TOKEN_SPLIT_RE` must widen.
   If it formats the stored `message` before any markdown pass, it is also the substitute-first
   order §5.1 forbids (a `|` or `**` in a value rewrites the body). Unverified — ask.
3. **15 Figma frames ≠ 15 configs.** `NotificationType` has **118** values, each its own config row
   with its own variables. Login-failed has no event (`LOGIN_FROM_NEW_DEVICE` is something else);
   bank-removed has none (only `*_REJECTED`, meaning "submission refused"); OTP spans ~10
   `*_VERIFY_REQUEST`-style events. Deposit / withdraw / KYC / bank frames fan out across fiat +
   crypto or level 1 + level 2 with different row sets (a crypto deposit has network / txid /
   address, not a tracking code). Someone has to decide the event → template mapping.
4. **No OTP discriminator** on `NotificationType`, so the panel cannot gate `code` to the OTP
   template.
5. **`variant` casing and nullability.** Landed upper-case and nullable; spec §5.4.1 said lower-case
   and required. The panel sends upper-case and requires it. The shell lower-cases before use.
   Confirm what is stored before seeding.
6. **`message` is required by the DTO** whenever the row is written; spec wants it optional (OTP has
   no body). The panel requires it while active.
7. **`is_html` defaults to false** on both input DTOs. Old rows created without the flag may be
   HTML flagged false; the panel now corrects this on the next save (§5). The backend must decide
   what it does with each value today.
8. **HTML → markdown migration** of stored bodies (spec §8 item 8) blocks flipping new configs to
   markdown.
9. **Global settings record** has no API, no storage and no panel page.
10. **Preview render endpoint** (spec §6) does not exist; the panel has no live preview.

---

## 9. Rules that are easy to break

**Pipeline (backend and `render_reference.py`)**

- Order is load-bearing: markdown → HTML (raw HTML **off**) → flatten `<thead>/<th>` → substitute
  tokens with each value HTML-escaped → render shell → inline CSS **last, over the whole
  document**. Substituting before markdown lets a `|` or `**` in a user-controlled value rewrite the
  table or inject markup.
- `{{ body | safe }}` is the **only** `| safe` in the shell. Autoescape must stay on.
- Hero `code` / `title` / `subtitle` are plain strings: **do not pre-escape** — autoescape does it
  once. (The reference script double-escaped `code` until 2026-10-06.)
- Tokens resolve in text only, never inside a link target (`href="%7BURL%7D"`).
- Unknown tokens stay visible. Never blank them.
- premailer flags are not optional: `remove_classes=False`, `keep_style_tags=True`,
  `strip_important=False`, `disable_validation=True`, `disable_basic_attributes=["height"]`
  (otherwise `height:auto` mirrors to `height="auto"` and Outlook collapses the hero).
- **No HTML sanitiser after inlining** — it strips the `style` attributes and un-styles everything.
- Text part: built from the markdown **source**; parse table rows before substituting; hold tokens
  out of the emphasis strip; split cells on unescaped `|` only; send `text/plain` **first**,
  `text/html` second.

**Shell CSS**

- **Never quote a font family** in `base.html.j2`. Autoescape turns `'` into `&#39;` inside
  `<style>`, cssutils drops the declaration, and every element silently loses `font-family`.
- **No Latin-only family in the stack** (Roboto, Helvetica Neue were rejected). Fallback is per
  character; mixed-script lines would get two typefaces.
- Keep the `mso` block that pins Outlook to Tahoma; Word otherwise falls to Times New Roman.
- `th` is styled identically to `td` — GFM forces a header row, and it must look like a data row.
- **The hero never stacks** on mobile (the PNG's baked white corners would notch). Below 620px the
  illustration becomes a background on the **whole hero**, `auto 100%`, `left center`. Two earlier
  variants on the image cell cropped the artwork or seamed — see the comment in the shell.
- No `display:block` on any `<td>` on mobile — the cell escapes the card.
- CSS comments inside `<style>` ship to every recipient (~33 KB HTML; Gmail clips at ~102 KB).
  Prefer Jinja `{# #}` comments for new notes.

**Panel**

- Do not flip the editor to `format="markdown"` globally — it flattens stored HTML to plain text
  (`htmlToPlainText`) and the backend does not render markdown yet.
- Do not set `withHeaderRow: false` on tables — headerless GFM tables do not round-trip.
- Do not derive `hero_url` from `variant` or vice versa (15 ↔ 3; four templates share `ERROR`).

---

## 10. "The email looks broken" — check these first

1. **Images or brand font missing?** Check the host first (`cdn/README.md` §6 loop). Font also needs
   CORS, which dev lacks — Tahoma / system font is the designed fallback.
2. **Gmail shows Tahoma/system font?** Expected. Gmail strips `@font-face` in every client.
3. **Nothing loads in a sent preview?** `preview-*.html` carry relative `cdn/...` URLs by design.
   Regenerate with `EMAIL_ASSETS_BASE_URL` (§6).
4. **Text lost its font in one element?** Someone quoted a family name in the shell.
5. **Styles gone entirely?** A sanitiser runs after inlining, or the inliner did not run.
6. **Literal `{SOMETHING}` in delivered mail?** The token name does not match the metadata key
   (see §8 items 1–2) — that is the system working as designed.

---

## 11. Changes from the 2026-10-06 review

| Where | Fix |
|---|---|
| `render_reference.py` | Hero `code` was HTML-escaped twice (`1&2` → `1&amp;amp;2`). Now escaped once by autoescape. |
| `render_reference.py` | `<th style="text-align:…">` (column alignment) was not flattened, leaving `<th …>…</td>`. Now matched with attributes. |
| `render_reference.py` | `linkify` option was a silent no-op (needs `linkify-it-py`); removed. `strikethrough` enabled — the editor emits `~~text~~`. |
| `render_reference.py` | Text part: escaped `\|` split cells; `\*`/`\_` left backslashes; `**` stayed in cells; `#`/`>` prefixes stayed; intraword `_` was stripped (`my_var` → `myvar`). All fixed. Probe extended to cover them. |
| `base.html.j2` | `.sm-subtitle` was defined but never applied; the subtitle now shrinks on mobile (four-line hero 133 → 97px at 375px, measured with live assets, no seam). |
| `base.html.j2` | `variant` lower-cased before the (unused) `accent` lookup — the API sends upper-case. Stale comments fixed. |
| `optimize_assets.py` | Looked in `assets/hero/` (does not exist; masters are in `assets/masters/hero/`) and wrote JPEGs beside the masters instead of `cdn/hero/`. Fixed; told users to delete the masters — removed. |
| `requirements.txt` | `pillow` was missing. |
| `.gitignore` | `docs/email/__pycache__/` ignored and the tracked `.pyc` removed. |
| Panel | Editor format now follows the stored body, so `is_html` stays truthful and markdown bodies are not wrapped into `<p>` on save. |
| Panel | Update mapper sends `null` for cleared optional fields. |
| Panel | Hero select keeps a stored value outside the 15 (versioned re-export) visible. |
| Spec | Duplicate paragraph, §5 section order, stale font stack, stale `cover` hero rule, `§5.0` example (title in body, lower-case variant), "step 3" token substitution, asset counts, hosting status, two §8b headings, phase table. |

---

## 12. Suggested next steps

1. Get the variable names and the event → template mapping from the backend (§8 items 1, 3).
2. Settle the `str.format` conflict (§8 item 2) — the contract cannot hold while it stands.
3. DevOps: `Cache-Control`, font CORS, production bucket.
4. Backend: implement §5.1 in the send path, mirroring `render_reference.py`; add the preview endpoint.
5. Build the global settings record (API + panel page).
6. Seed the templates from spec §4 with real tokens; then mail-tester + Litmus (spec §8c).
7. Migrate stored HTML bodies to markdown, then default new configs to markdown.
