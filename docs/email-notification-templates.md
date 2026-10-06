# Email Notification Templates — Implementation Spec

**Status:** proposal, for review by PM and Backend Lead — panel side built, backend send path pending
**Date:** 2026-08-05 (revision 2 — supersedes the 2026-08-03 structured-form proposal); status notes current as of 2026-10-06
**Handover / current state:** [`docs/email/README.md`](email/README.md) — start there; this file is the design rationale
**Source of truth:** [Figma — Email Templates](https://www.figma.com/design/Ipvfcju1ptNLqunmDLRfWQ/Email-Templates?node-id=34-490&m=dev) (`Templates` section, 15 frames)

---

## Changes in this revision

Revision 1 proposed decomposing each email into a structured JSON form (title / subtitle /
repeatable rows) with a bespoke admin UI. This revision replaces that with a **single markdown body
slot**: the PM writes the middle of the email in the editor we already have, and the backend wraps
it in the fixed shell.

Same guarantee — the PM never touches layout, colours, or the header/footer. Simpler form, less
frontend work, and it removes the token-syntax conflict that was blocking sign-off (§5.2, now
resolved).

---

## 1. Summary

The 15 email designs are **not 15 independent templates**. They are one layout filled in 15
different ways. Every frame in Figma has the identical structure:

```
Header      ناربیت logo + بلاگ · بازارها · معامله آسان        ← identical in all 15, code
Hero        illustration + accent colour                      ← selected by `variant`, code
Body        title, optional subtitle, 0–4 label/value rows     ← THE EDITABLE SLOT
Footer      contact, address, hours, app links, security note  ← identical in all 15, code
```

The proposal is therefore:

- **The shell is code.** One HTML email template, built once, lives in the backend repo. Header,
  hero frame, footer, all CSS.
- **The body is content.** The PM writes it as **markdown** in the existing editor, including
  `{TOKEN}` variables.
- **The backend joins them** at send time: markdown → HTML → CSS inlined → tokens substituted →
  injected into the shell.
- **The PM edits without a developer and without a deploy.**
- **The PM cannot change layout, colours, spacing, header, or footer.** Those are not reachable
  from markdown.

Rendering is **Jinja2** for the shell, as proposed by the Backend Lead. The PM's body does *not*
pass through Jinja — see §5.2.

---

## 2. Why not the alternatives

### Not: paste HTML into the rich-text editor

The email form currently uses the TipTap editor in **HTML mode**
(`src/pages/notifications/components/modal/forms/email-form.tsx:49`). TipTap is a *schema-based*
editor: pasted HTML is parsed into an internal document, and anything not declared in its schema is
**silently discarded**. What is saved is TipTap's re-serialisation of whatever survived, not the
original input.

Measured against the extension list actually configured in `src/components/editor/editor.tsx:129`:

| Email HTML requires | Result in the editor |
|---|---|
| `style="..."` inline on every element | dropped — no `TextStyle` / `Color` / `TextAlign` extension loaded |
| `<!--[if mso]>` Outlook fallbacks | dropped — HTML comments are ignored by the parser |
| `<td bgcolor width align valign>` | dropped — cells keep only `colspan`, `rowspan`, `colwidth`, `align` |
| `<img width height>` | dropped — image node keeps `src` / `alt` / `title` only |
| `cellpadding` / `cellspacing` / `border` | dropped |
| `<style>`, `<head>`, doctype | dropped — only body content is parsed |

Additionally, `editor.tsx:115` explicitly intercepts pasted HTML source and parses it. The paste
therefore *appears* to succeed while the styling is being stripped. A pasted email template would
arrive as unstyled paragraphs.

This is correct behaviour for a rich-text field. It is simply not an HTML template store.

**This is why the slot is markdown, not HTML** (§3.2). In markdown mode nothing is stripped — it is
TipTap's native storage format and round-trips cleanly.

### Not: upload a finished `.html` file per template

Technically sound — the file bypasses the editor entirely and reaches the backend byte-for-byte.
But it gives the PM control over *which file is active* and nothing else. Every wording change,
every added or removed token, returns to a developer and a redeploy of assets.

It also scales badly on shared content: the footer is byte-identical in all 15 templates, so
changing the support phone number would mean regenerating 15 files.

### Not: a fully structured form (revision 1)

Decomposing the body into `title` / `subtitle` / `rows[]` fields with a `useFieldArray` list is
safer — the PM provably cannot produce a malformed layout. It was rejected because:

- It requires a bespoke admin form, a per-field validation layer, and a preview renderer that
  duplicates the backend's layout logic in TypeScript.
- It boxes the PM in: no free paragraph, no emphasis, no link, no list. Several of the 15 templates
  (KYC rejected, OTP) want a sentence of explanation that has nowhere to go.
- The editor already exists, already has a variable bar, and already round-trips tables.

The markdown slot gives up some layout safety (§7) in exchange for a three-field form and materially
less frontend work. Given the stated goal — widen the PM's editing access and simplify the UI — that
is the right trade.

---

## 3. Content model

### 3.1 Global settings (one record, applies to all templates)

Edited once; every email picks it up. This is what makes the shared header and footer maintainable,
and it is the part the file-upload approach cannot do.

| Field | Example |
|---|---|
| `brand_name` | ناربیت |
| `logo_url` | `logo.png` — resolved against `assets_base_url`; falls back to a text wordmark |
| `nav_links[]` | معامله آسان, بازارها, بلاگ (label + url) |
| `dashboard_cta` | داشبورد (label + url) — the dark pill at the left of the header |
| `support_phone` | 021-4568795 |
| `support_email` | support@example.com |
| `address` | تهران، خیابان شهید فیاضی، پلاک ۳، واحد ۷ |
| `hours_note` | ۷ روز هفته به صورت ۲۴ ساعته در دسترس هستیم. |
| `app_links[]` | کافه بازار, Google Play, لینک مستقیم, وب اپلیکیشن (label + url + icon_url 20×20) |
| `social_links[]` | X, Instagram, Telegram, LinkedIn (label + url + icon_url 36×36) |
| `icons` | the four contact glyphs — `{phone, mail, address, hours}`, 20×20 each |
| `security_note` | در صورتی که این درخواست از سمت شما نبوده است… |

`dashboard_cta` and `social_links` were not in revision 1 — both appear in every
Figma frame and were missed until the file was opened.

**All three lists are ordered right-to-left**: index 0 renders rightmost, matching Persian reading
order. The examples above are in the order the Figma frames show them.

**Image fields hold short paths, not full URLs.** `logo.png`, `contact/phone.png`,
`hero/hero-otp.jpg` — relative to the published `cdn/` folder. The shell resolves them against a
single deployment value:

```
assets_base_url = https://example.com/emails
```

That is one environment variable rather than 29 absolute URLs spread across the settings record and
15 template configs, and changing host later is one edit. A field containing `//` is treated as a
full URL and passed through untouched, so any individual asset can still be overridden. With no
base URL set, every image falls back to its text or colour placeholder and the email still sends.

The value above is the shape, not the live one — for the current dev base URL and what is actually
hosted against it, see §8.

### 3.2 Per-template content

Five new fields (`title`, `subtitle`, `code`, `variant`, `hero_url`) beside the existing `subject` and
`body` (`message`) on the email notification config.

| Field | Type | Required | Notes |
|---|---|---|---|
| `subject` | string | yes | unchanged from today |
| `title` | string | yes | hero headline — sits **over the gradient**, so it cannot come from markdown |
| `subtitle` | string | no | hero sub-line, same reason; absent in OTP |
| `code` | string | no | **OTP only** — renders in a tinted pill inside the hero, under the title |
| `variant` | `SUCCESS` \| `ERROR` \| `INFO` | yes | **exactly these three** (the API's casing — see §5.4.1). Records which badge the illustration carries — it does **not** draw it, and changes nothing in the rendered HTML. Full contract in §5.4.1 |
| `hero_url` | string | yes | this template's illustration, as a short path — `hero/hero-otp.jpg` (§8a). §4 abbreviates it to the file stem |
| `body` | markdown string | no | the editable slot — the rows, plus any free text. Empty in OTP |

> **Corrected after opening the Figma file.** Revision 2's first draft put the title and subtitle
> inside the markdown body. The design places them on top of the hero gradient, beside the
> illustration — and markdown has no way to position text over a background. They are therefore
> their own fields. It is still one editor and no repeatable list, so the simplification that
> motivated this revision holds.

> **Corrected again, on review of the OTP frame** ([node 11-3809](https://www.figma.com/design/Ipvfcju1ptNLqunmDLRfWQ/Email-Templates?node-id=11-3809&m=dev)).
> Both earlier drafts treated the OTP code as body content — a markdown code fence rendered as a
> grey panel below the hero. The design puts it **inside the hero**, in a tinted pill directly under
> the title, and the OTP email has **no rows and no body at all**: hero → divider → footer. So `code`
> is its own field and `body` is optional. The shell skips the body row entirely when it is empty,
> because an empty cell still contributes its padding.

The stored body for template 1, exactly as `getMarkdown()` emits it:

```markdown
| مقدار | {AMOUNT} |
| --- | --- |
| شماره پیگیری | {TRACKING_CODE} |
| تاریخ ثبت | {CREATED_AT} |
```

Note the `| --- | --- |` delimiter — see §3.3. It is part of GFM table syntax, not something the PM
types or sees.

### 3.2.1 What the design actually specifies

Read from the Figma file rather than assumed. The earlier draft of this document guessed these from
`src/theme/theme-config.ts` and got the brand colour wrong — that file carries the Minimal template
defaults (green `#00A76F`), not Narbit's.

| Token | Value |
|---|---|
| brand | `#FF5C00` |
| success badge | `#16A34A` |
| error badge | `#DC2626` (`--destructive`) |
| foreground | `#09090B` |
| muted foreground | `#71717A` |
| muted background (rows, app cards) | `#F4F4F5` |
| dark pill (`داشبورد`) | `#18181B` on `#FAFAFA` text |
| font | IRANYekanXFaNum — **Tahoma in email**, see §8 |
| type scale | 12/16, 14/20, 16/24, 18/28, 30/36 |
| card | 600px wide, 520px content, 40px side padding |
| rows | 52px tall, 8px gaps, 8px radius; hero 16px radius |

**The hero gradient is brand orange in every variant — success and error alike.** Only the small
badge on the illustration changes. This is the opposite of what revision 1 assumed, and it means
`variant` drives **nothing at all** at render time. It is kept because the form stores it and because
it records which illustration an author should pick — but the illustration itself is selected by
`hero_url`, its own field. See §5.4.1.

### 3.3 The rows are a markdown table

The label/value rows are the only part of the design plain markdown cannot express. A GFM pipe
table covers it:

- The editor already ships GFM pipe tables with their own markdown tokenizer and serializer, so
  tables round-trip through `getMarkdown()` unchanged (`src/components/editor/editor.tsx:148`).
- The toolbar already exposes insert-table plus add/remove row and column
  (`src/components/editor/components/toolbar.tsx:144`, `table-block.tsx`). It is not gated behind
  `fullItem`, so it is available with the current props.
- The PM adds a row with a toolbar button. No markdown syntax needs to be typed or understood.

The table carries **structure only**. Borders, cell padding, right-alignment of the label column,
and the divider rules are defined once in the shell's CSS and applied to every template's table
(§5.1 step 4). The PM cannot restyle it.

**Convention:** two columns, label first, value second. Templates 7 (KYC approved) and 15 (OTP) are
the exceptions — both have no rows at all, and OTP has no body whatsoever; its code lives in the
hero via the `code` field. See §4.

**The first row is a GFM header row, and that is unavoidable.** The toolbar inserts tables with
`withHeaderRow: true` (`src/components/editor/components/table-block.tsx:58`), and GFM has no
table syntax without a header plus its `| --- | --- |` delimiter. The design has no header row, so
the shell CSS must **style `th` identically to `td`** — same background, same weight, same padding.
The PM's first label/value pair then lands in the header cells and looks like every other row.

Do not "fix" this by flipping `withHeaderRow` to `false`; a headerless GFM table is not valid
markdown and will not round-trip.

---

## 4. Template inventory

All 15 frames, expressed in the model above. This is the complete migration list, and the copy is
transcribed from the Figma frames rather than paraphrased — it can be pasted straight into the
seed data.

| # | Template | Variant | `title` | `hero_url` | `body` — row labels |
|---|---|---|---|---|---|
| 1 | Deposit — success | success | واریز موفق | `hero-deposit-success` | مقدار, شماره پیگیری, تاریخ ثبت |
| 2 | Deposit — failed | error | خطا در واریز | `hero-deposit-failed` | مقدار, شماره پیگیری, تاریخ ثبت |
| 3 | Withdraw — success | success | برداشت موفق | `hero-withdraw-success` | مقدار, کارمزد, شماره حساب مقصد, تاریخ ثبت |
| 4 | Withdraw — failed | error | خطا در برداشت | `hero-withdraw-failed` | مقدار, شماره حساب مقصد, تاریخ ثبت |
| 5 | Login — success | success | ورود موفق | `hero-login-success` | دستگاه, مرورگر, موقعیت مکانی, تاریخ |
| 6 | Login — failed | error | ورود ناموفق | `hero-login-failed` | دستگاه, مرورگر, موقعیت مکانی, تاریخ |
| 7 | KYC — approved | success | تایید احراز هویت | `hero-kyc-approved` | *(no table)* |
| 8 | KYC — rejected | error | رد احراز هویت | `hero-kyc-rejected` | دلیل رد |
| 9 | 2FA enabled | success | ورود دو عاملی فعال شد | `hero-2fa-enabled` | تاریخ ثبت |
| 10 | Password changed | info | رمز عبور تغییر کرد | `hero-password-changed` | تاریخ ثبت |
| 11 | Trade — success | success | معامله موفق | `hero-trade-success` | پرداختی, دریافتی, تاریخ ثبت |
| 12 | Email verified | success | تایید ایمیل | `hero-email-verified` | تاریخ ثبت |
| 13 | Bank account added | success | حساب بانکی جدید | `hero-bank-added` | بانک, شماره کارت, شماره شبا, تاریخ ثبت |
| 14 | Bank account removed | info | حذف حساب بانکی | `hero-bank-removed` | بانک, شماره کارت, شماره شبا, تاریخ ثبت |
| 15 | OTP | info | رمز یکبار مصرف | `hero-otp` | *(none — body empty; `code` field in the hero)* |

### Subtitles, verbatim from the frames

| # | `subtitle` |
|---|---|
| 1 | کیف پول شما شارژ شد. |
| 2 | واریز دستی شما با خطا مواجه شد. لطفا با پشتیبانی تماس بگیرید. |
| 3 | برداشت شما با موفقیت ثبت شد و به زودی به حساب شما واریز خواهد شد. |
| 4 | برداشت شما با خطا مواجه شد. مبلغ برداشتی به کیف پول شما بازگردانده می‌شود. |
| 5 | ورود شما با موفقیت انجام شد. |
| 6 | یک تلاش برای ورود ناموفق به حساب شما اتفاق افتاده است. |
| 7 | احراز هویت سطح یک شما با موفقیت تایید شد. |
| 8 | متاسفانه احراز هویت سطح دو شما رد شد. |
| 9 | *(none)* |
| 10 | به دلایل امنیتی با تغییر رمز عبور تا مدت ۲۴ ساعت شما قادر به برداشت نخواهید بود. |
| 11 | معامله شما با موفقیت انجام شد. |
| 12 | ایمیل شما تایید شد. |
| 13 | یک حساب بانکی جدید به حساب‌های شما اضافه شد. |
| 14 | حساب بانکی زیر حذف شد. |
| 15 | *(none — the `code` pill sits where a subtitle would)* |

Fourteen of the fifteen fit the markdown slot with no special handling. **Template 15 (OTP) is the
one genuine exception**: no rows, no body, and the code rendered in the hero via the `code` field.
It is the only template where the PM's editor is left empty.

Note that templates 5 and 6 (Login) live under the `Withdraw` section in Figma rather than a section
of their own — worth knowing before anyone goes looking for them.

---

## 5. Backend contract

### 5.0 What the frontend sends

The editor's `getMarkdown()` output, verbatim. No frontend pre-processing, no serialisation step,
no client-side token handling.

```jsonc
{
  "subject": "واریز موفق",
  "title": "واریز موفق",
  "subtitle": "کیف پول شما شارژ شد.",
  "code": null,
  "variant": "SUCCESS",
  "hero_url": "hero/hero-deposit-success.jpg",
  "message": "| مقدار | {AMOUNT} |\n| --- | --- |\n| شماره پیگیری | {TRACKING_CODE} |\n| تاریخ ثبت | {CREATED_AT} |\n",
  "is_html": false,
  "status_type": "ACTIVE"
}
```

The title and subtitle are their own fields (§3.2) — they never appear in `message`. This is the
target shape; today the panel still writes HTML with `is_html: true` for every record that is not
already stored as markdown (§6).

`message` is a plain markdown string. The variable chips need no special handling on the way out or
back in: the node serialises to bare `{ID}` (`src/components/editor/extension/variable.ts:100`) and
a custom tokenizer parses `{ID}` back into a chip on load (`variable.ts:86`). The round-trip is
exact, and it is deterministic — both sides key off the literal `{...}` token rather than guessing
from prose.

Two escaping details the backend parser must handle, both produced by the serializer, both standard:

- A literal `|` inside a table cell arrives as `\|` (`src/components/editor/extension/table.ts`).
  Any GFM-compliant parser un-escapes it.
- Markdown special characters in prose arrive backslash-escaped as usual.

### 5.1 Rendering pipeline — the order is load-bearing

Render input is the global settings + the config's per-template fields (§3.2) + the runtime
variable values.

```
1. markdown → HTML          markdown-it / mistune, GFM tables + strikethrough on, raw HTML OFF
1b. flatten the table head  <thead>/<th> → ordinary <tbody>/<td> rows (§5.5)
2. substitute {TOKEN}       replace against runtime data, each value HTML-escaped before insertion
2b. build the text part     from the markdown SOURCE, in parallel with the HTML (§5.6)
3. render the shell         Jinja2 renders docs/email/base.html.j2 with {{ body | safe }},
                            plus title / subtitle / code / hero_url, plus global settings
                            (`variant` is passed but drives nothing — §5.4.1)
4. inline the CSS           premailer (or equivalent) over the WHOLE document — email clients need
                            style="" on the element, not a <style> block
5. assemble multipart       multipart/alternative: text/plain FIRST, text/html SECOND (§5.6)
```

> **Correction against the first draft of this revision**, which had the inliner at step 2, before
> the shell was rendered. That is wrong: the stylesheet lives *in* the shell, so the PM's tags only
> meet their rules once they are inside it. Inlining early would mean maintaining the body CSS as a
> second, separate stylesheet kept in sync by hand. Inlining last, over the assembled document, uses
> one stylesheet and also inlines the shell's own rules for free. Verified against a working
> implementation — see `docs/email/render_reference.py`.

**Step 2 must come after step 1.** If tokens are substituted into the markdown source, a runtime
value containing `|`, `*`, `_`, `#`, or `<` rewrites the PM's table or injects markup into outgoing
mail. Bank labels and user names are user-controlled, so this is a live injection path, not a
theoretical one. After step 1 the table is already `<td>` elements and a `|` in a value is just a
character.

`{{ body | safe }}` at step 3 is safe **only because** step 2 escaped every runtime value and step 1
ran with raw HTML disabled — so a `<script>` typed into the editor is escaped rather than passed
through. It is the only `| safe` in the shell and must stay that way.

**Inliner configuration is not optional.** The mobile layout is `@media` rules on `.sm-*` classes,
and `@media` cannot be inlined. With premailer:

```python
premailer.transform(document, remove_classes=False, keep_style_tags=True,
                    strip_important=False, disable_validation=True)
```

Strip either flag and the email stops being responsive. As a bonus premailer also emits the
`align` / `valign` / `width` HTML attributes Outlook needs alongside the CSS.

A runnable reference implementation of all four steps, with the 15 templates' shapes as test data,
is in **`docs/email/render_reference.py`**. It is the executable version of this section — the
backend should reimplement it in the real send path, keeping the order.

**What the backend must not do:**

- Do not run Jinja on `message`. It is not a Jinja template, and CSS braces are not the only reason
  — `{TOKEN}` is deliberately not Jinja syntax (§5.2).
- Do not substitute tokens before step 1.
- Do not run an HTML sanitiser after step 4; it will strip the `style` attributes the inliner just
  added and silently un-style every email (§8 item 6).
- Do not blank an unknown token. Leaving `{FOO}` visible in the delivered email is a loud bug
  report; an empty cell is a silent one.
- Do not pre-escape the hero `code` (or `title` / `subtitle`). They go into the shell as plain
  strings and autoescape escapes them once; escaping before as well delivers `&amp;amp;`.
- Do not expect tokens inside a link target. markdown-it percent-encodes the braces
  (`[x]({URL})` → `href="%7BURL%7D"`), so they are never substituted there — and must not be, since
  the step-2 escaping is text-safe, not attribute-safe.

> **Open conflict with the live dispatcher.** The generated `TemplateVariable` docstring says the
> backend resolves `{name}` with `str.format(**notification.metadata)`. That contradicts this section
> in four ways: a missing key raises `KeyError` instead of staying visible; a literal `{` in admin copy
> raises `ValueError`; `{a.b}`, `{a[0]}`, `{a!r}`, `{a:>10}` are live format syntax; and the names are
> Python kwargs (likely lower snake_case) while the reference `TOKEN_RE` matches only `[A-Z0-9_]+`.
> Unresolved — see `docs/email/README.md` §8.

### 5.2 Token syntax — resolved, no decision needed

Revision 1 raised a conflict: the variable chips emit single-brace `{TOKEN}`
(`src/components/editor/extension/variable.ts:64`), while Jinja2 expects `{{ TOKEN }}` and would
silently leave `{TOKEN}` as literal text. Reconfiguring Jinja to single braces was unsafe because
the shell contains a `<style>` block full of CSS braces that Jinja would try to parse.

**This approach dissolves the problem.** The PM's body never passes through Jinja — it is a plain
string substitution at step 2. Jinja only ever renders the shell, which the PM cannot edit and
which is the only place CSS braces live.

Consequences:

- `{TOKEN}` single-brace stays as-is for **all** channels — email, SMS, and push.
- No change to `src/components/editor/extension/variable.ts`.
- No "the two channels differ" question for the Backend Lead.

### 5.3 Autoescape — still required

`autoescape` must be enabled on the Jinja environment for the shell, and every runtime value must
be escaped at step 3. Several variables carry user-controlled text (names, bank account labels).
With escaping off this is an HTML injection path into outgoing mail. `| safe` is applied to exactly
one variable — the already-sanitised body — and to nothing else.

### 5.4 Storage

Per-template, on the existing email notification config:

| Column | Type | Notes |
|---|---|---|
| `subject` | existing | unchanged |
| `message` | existing | now stores **markdown**, not HTML — the `body` slot. May be empty (OTP) |
| `is_html` | existing | false for this channel, or dropped; the stored value is markdown now |
| `title` | new, string | hero headline, required |
| `subtitle` | new, string | nullable — absent in 2FA and OTP |
| `code` | new, string | nullable — OTP only |
| `variant` | new, short string | three values — landed upper-case (`SUCCESS` \| `ERROR` \| `INFO`). See §5.4.1 |
| `hero_url` | new, string | short path, e.g. `hero/hero-otp.jpg` (§8a) |

Global, one record (§3.1): `brand_name`, `logo_url`, `nav_links[]`, `dashboard_cta`,
`support_phone`, `support_email`, `address`, `hours_note`, `app_links[]`, `social_links[]`,
`icons{}`, `security_note`.

Deployment config, one value: `assets_base_url`.

The five new per-template columns could equally be one JSON `content` column. Separate columns are
the better fit here — every one of them is required by the form, none is repeatable, and the admin
panel validates each independently. JSON would buy flexibility this model does not need.

Migration path for existing `message` values from HTML to markdown to be confirmed (§8 item 8).

### 5.4.1 `variant` — the exact enum, and what it does not do

**Accepted values — exactly three, lowercase, no others:**

    success | error | info

Required on every template. No empty string, no `null`, no `warning`, no `danger`, no
title-case. Suggested storage: `VARCHAR(16)` with a check constraint, or a DB enum.

Per-template values are already fixed — see the Variant column in §4. The distribution is
**8 `success`, 4 `error`, 3 `info`**.

**What it does at render time: nothing.** The field's name suggests otherwise, so this is
worth reading twice:

- The hero gradient is brand orange in every variant, success and error alike (§3.2.1).
  There is no per-variant colour anywhere in the output.
- The green tick / red warning badge is **baked into the hero illustration JPG**. It is
  pixels, not markup.
- The illustration is chosen by **`hero_url`**, a separate required field — not by `variant`.

In `docs/email/base.html.j2` the field is read exactly once, where it computes an `accent`
colour (case-insensitively — `variant | lower`) that is then **never referenced again**. Two
templates differing only in `variant` render byte-identical HTML.

**So the backend must not:**

- derive any colour, style or CSS from `variant` — the shell ignores it, and a colour
  introduced here could not match the illustration's baked-in badge anyway;
- derive `hero_url` from `variant` — the mapping is 15-to-3, not 3-to-15, so it does not
  invert. Store and send both, independently;
- treat it as a template discriminator. It is not one: four templates share `error` (§4).

**Then why store it?** It is authoring metadata. The PM sets it in the form (§6), it records
the template's intent, and it is what an author consults when picking the matching
illustration. It also becomes load-bearing the moment the design moves the badge out of the
PNG — `accent` is already wired and would only need referencing. Until then: round-trip it
faithfully, and change nothing in the output based on it.

> **Landed in the API as of 2026-09-30**, as `variant?: EmailVariantType | null` on the create,
> update and output DTOs — so all five per-template fields of §5.4 are now present and the §6
> select is built (`EMAIL_VARIANT` in `src/constants/selects.ts`).
>
> **The generated enum is upper-case** — `SUCCESS` | `ERROR` | `INFO`, not the lower-case triple
> this section specifies. The panel sends what the DTO declares; the three values and their
> meaning are unchanged. Either the backend normalises on the way in, or this section's casing
> should be corrected to match — worth settling before the templates are seeded (§9 phase 6).
>
> The DTO also types it **nullable**, where this section calls it required. The panel treats it as
> required while the channel is enabled — same as `title` — so nothing it writes leaves it unset.

### 5.5 Flatten the GFM header row (step 1b)

GFM has no table syntax without a header row, and the toolbar inserts tables with
`withHeaderRow: true`, so the PM's first label/value pair always arrives as `<thead><th>`
(§3.3). The design has no header row, and a screen reader announcing *"مقدار, column header"* for
what is ordinary data is simply wrong.

Rewrite it to a plain `<tbody>` row before substitution. Visually nothing changes — the shell styles
`th` and `td` identically — so this is purely an accessibility fix.

**Merge into one `<tbody>`, not two.** Two would be valid HTML, but one plain table keeps any
`tr:first-child` / `tr:last-child` rule added to the shell later meaning what it says. Match `<th`
with its attributes, not as a bare `<th>`: a column alignment (`| :--- |`) makes markdown-it emit
`<th style="text-align:left">`.

### 5.6 The plain-text part (steps 2b and 5)

**Every message must be sent as `multipart/alternative` with a real text/plain part.** HTML-only mail
trips SpamAssassin's `MIME_HTML_ONLY`, and text-only clients get nothing to show.

Build the text part from the **markdown source**, not by stripping tags from the HTML. The markdown
the PM already wrote *is* the text version — this is where storing markdown instead of HTML pays off
directly. Pipe rows become `label: value`, links become `text (url)`, emphasis markers drop.

Two rules carry over from the HTML path:

- **Parse the table before substituting tokens**, for the same reason as step 2 — a value containing
  `|` would otherwise split into a phantom column. No escaping is needed; it is plain text.
- **Hold tokens out of the emphasis strip.** `_` is both a markdown emphasis character and a legal
  token character, so a naive strip turns `{USER_NAME}` into `{USERNAME}`, which matches nothing and
  reaches the recipient as a literal brace.
- **Honour the serializer's escapes.** A cell boundary is an *unescaped* `|`; `\|` is a literal pipe
  inside a cell. Elsewhere `\*`, `\_` etc. keep their character and lose the backslash. Intraword
  `_` (`my_var`) is not emphasis and stays.

Part order is part of the spec: clients render the **last** part they understand, so `text/plain`
must come first and `text/html` second. Reversed, every HTML-capable client shows the plain text.

---

## 6. Admin panel changes

`email-form.tsx:49` currently renders:

```tsx
<Field.Editor fullItem format="html" name="message" variables={editorVariables} />
```

Two changes:

```tsx
<Field.Select name="variant" label={t('variant')} options={VARIANT_OPTIONS} />
<Field.Editor fullItem format="markdown" name="message" variables={editorVariables} />
```

- `format="markdown"` — the whole point of §2. In markdown mode nothing is stripped, underline is
  correctly disabled (markdown has no underline syntax, `editor.tsx:131`), and `getMarkdown()` is
  used for storage instead of `getHTML()`.
- `variant` select — three options, choosing which badge the hero illustration carries.
- `title` / `subtitle` text inputs — they render over the hero gradient, so they cannot live in the
  body (§3.2).
- `subject` is unchanged.
- The variable bar is unchanged and keeps emitting `{TOKEN}`.
- The table toolbar is already present and needs no prop change.

The resulting form, for the fourteen ordinary templates:

```
Subject:   [ واریز موفق                   ]
Type:      ( success ▾ )
Title:     [ واریز موفق                   ]
Subtitle:  [ کیف پول شما شارژ شد.          ]
Body:      ┌─────────────────────────────┐
           │ | مقدار | {AMOUNT} |        │
           │ | شماره پیگیری | {TRACKING} | │
           │ | تاریخ ثبت | {CREATED_AT} | │
           └─────────────────────────────┘
           [chips: {AMOUNT} {TRACKING_CODE} {CREATED_AT} …]
```

And for OTP, where the code replaces the subtitle and the body stays empty:

```
Subject:   [ رمز یکبار مصرف                ]
Type:      ( info ▾ )
Title:     [ رمز یکبار مصرف                ]
Code:      [ {OTP_CODE}                   ]
Body:      ┌─────────────────────────────┐
           │                             │   ← empty; the row is not rendered
           └─────────────────────────────┘
```

`code` is a plain text input, not the editor — it is a bare value, and running it through markdown
could only invent formatting nobody asked for.

> **As built (2026-10-06) — differs from the plan above in three places.**
> - `code` is **always shown**. `NotificationType` (118 values) has no flag marking the OTP event,
>   so gating it would be a guess.
> - `hero_url` **is** a form field: a clearable select over the 15 published paths, plus an extra
>   option for any stored value outside them (a versioned re-export).
> - The editor format **follows the record**: `format="html"` when the stored body is HTML (or the
>   flag says so, or it is empty), `format="markdown"` when it is stored as markdown with
>   `is_html: false`. New configs are still HTML. The full `format="markdown"` switch waits on the
>   backend pipeline (§9 phase 3) and the HTML → markdown migration (§8 item 8).

**Live preview (recommended, not blocking).** An iframe showing the composed email with sample
values. The preview must call a backend render endpoint rather than reimplementing the pipeline in
TypeScript — a second implementation will drift from the first and the PM will be reviewing
something the recipient never sees.

---

## 7. What the PM can and cannot change

**Can, without a developer:**

- Any wording — hero title, hero subtitle, body text, row labels.
- Add, remove, or reorder rows in any template (table toolbar).
- Add or remove a token anywhere in the body.
- Add a free paragraph, a link, a bulleted list, or emphasis — new in this revision.
- Switch a template's variant (success / error / info).
- Change header and footer content globally — nav links, dashboard button, contact details,
  address, hours, app links, social links, security note — once, applying to all 15.
- Activate or deactivate a template.

**Cannot (requires a developer):**

- Colours, fonts, spacing, layout structure — none of it is reachable from markdown.
- Header and footer structure.
- The hero illustrations.
- Any new *kind* of block beyond what markdown expresses.

**Accepted risk (new in this revision).** Because the body is free-form, the PM can produce a
*valid but off-design* email — a stray heading, an extra blank paragraph, a three-column table, a
table where the design expects none. Nothing breaks and nothing leaks; it just looks wrong. Two
mitigations, both cheap:

1. The live preview (§6) — the PM sees it before saving.
2. Seed all 15 templates from §4 so the PM starts by editing a correct body rather than composing
   one from an empty box.

This is the deliberate trade against revision 1's structured form. If off-design emails turn out to
be a recurring problem in practice, the structured form remains available as a later tightening —
the storage change would be contained to the `body` column.

---

## 8. Dependencies and open items

| # | Item | Owner | Blocking? |
|---|---|---|---|
| 1 | **Static host for images.** Absolute HTTPS URLs required — relative paths do not resolve in email clients, and base64 data URIs are blocked by Gmail and stripped by Outlook. A CDN or public bucket with stable URLs. All 29 files are exported and staged in `docs/email/cdn/` — publish that folder as-is and set the single `assets_base_url`. **Partially done on dev — see below.** | Backend / DevOps | **Yes** — nothing renders its images until this exists |
| 1a | ~~Illustrations per variant or per template~~ | — | **Resolved** — per template, `hero_url` is a sixth field; all 15 exported |
| 2 | ~~Token syntax `{{ }}` vs `{ }`~~ | — | **Resolved** — §5.2, `{TOKEN}` stays everywhere |
| 3 | Markdown → HTML library choice, GFM tables on, raw HTML off (§5.1 step 1) | Backend Lead | Yes |
| 4 | CSS inliner in the send path (§5.1 step 4) — premailer or equivalent, with `remove_classes=False` and `keep_style_tags=True` | Backend Lead | Yes |
| 5 | `autoescape` enabled, `\| safe` applied to the body only (§5.3) | Backend Lead | Yes |
| 6 | Does the send path already sanitise HTML? If a sanitiser runs after step 4 it may strip the inlined `style` attributes and undo the styling. | Backend Lead | Yes |
| 7 | Backend render endpoint for the live preview (§6) | Backend | No |
| 8 | Migration for existing `message` values from HTML to markdown (§5.4) | Backend Lead | No |
| 9 | Litmus / Email on Acid account for client testing | PM | No |

#### Asset hosting — current state (checked 2026-10-06)

DevOps published the folder to an ArvanCloud S3 bucket. The **dev** base URL is:

```
assets_base_url = https://storage.example.com/devnarpublic/media/static/cdn
```

**All 29 files are live** and byte-identical to `docs/email/cdn/`. The 15 heroes and the font, which
404'd from 2026-08-17, were uploaded on 2026-09-28 (`last-modified` 12:06 GMT). They serve the right
`Content-Type` (`image/png`, `image/jpeg`, `font/woff2`) with no redirect and no `Set-Cookie`.

Three follow-ups with DevOps, none blocking the render work:

- **No `Cache-Control` header** on the objects. `cdn/README.md` §4 asks for
  `public, max-age=31536000, immutable`; mail clients fetch these long after send.
- **No `Access-Control-Allow-Origin` on the font.** Apple Mail applies CORS to web fonts, so
  IRANYekanX does not load there yet — every client falls back to the system stack (harmless).
- **Production bucket URL is still unknown.** `devnarpublic` is the dev bucket. A delivered email
  points at its asset URL forever, so production mail must not be sent against this base.

### 8a. The asset list, exactly

All 28 images are exported and staged in `cdn/` (15 JPEG heroes + 13 PNGs), plus the optional font —
29 files. `assets/logo@3x.png` is the bare mark, kept for reference but not used by the shell. Every
image is also optional at render time — the shell degrades to the fallback
in the last column rather than showing a broken image, so it can ship before hosting exists.

| Asset | Count | File | Displayed at | Fallback if absent |
|---|---|---|---|---|
| Hero illustrations | 15 | `cdn/hero/hero-*.jpg` | 300×200 | translucent white disc on the flat hero colour |
| Header logo lockup | 1 | `cdn/logo.png` | 93×32 | text wordmark "ناربیت" |
| Contact glyphs | 4 | `cdn/contact/{phone,mail,map-pin,hours}.png` | 20×20 | omitted; the column keeps its width so the lines stay aligned |
| App-store icons | 4 | `cdn/app/{pwa,android,google-play,cafebazaar}.png` | 20×20 | label-only cards |
| Social icons | 4 | `cdn/social/{linkedin,telegram,instagram,x}.png` | 36×36 | text labels |

Heroes are exported @2x, everything else @3x. **42 KB of images per email** — a hero plus the logo
and twelve icons.

**The heroes are JPEG; everything else is PNG.** That split is deliberate:

- The heroes are smooth gradients with no transparency needed — they sit on a flat `#FFCFB3` field
  and their rounded left corners are already baked against white. JPEG q82 at 4:4:4 takes each from
  ~115 KB to ~13 KB, an 88% saving, visually indistinguishable from the source. Total across all 15:
  **1.7 MB → 191 KB**.
- Palette-reducing the PNGs instead reaches 8 KB but visibly bands the gradient, so that route was
  rejected. `optimize_assets.py` regenerates the JPEGs and holds a 40 KB per-file ceiling.
- 4:4:4 chroma (`subsampling=0`) is not the default and matters: the saturated orange and green
  against light peach smear under the usual 4:2:0, most visibly on the status badge.
- The icons stay PNG — flat colour, real transparency, varying backgrounds, and only ~52 KB for all
  twelve.

**Never SVG** — it does not render in Outlook, Gmail, or Yahoo. `logo.svg` is in the folder for
design reference only; do not link it from an email.

**Why the hero illustration is 300×200 and not a small icon.** The illustrations use a glass /
backdrop-blur treatment, which Figma can only export by baking in whatever sits behind it. There is
no clean transparent version to extract. Exporting the whole left half of the hero solves it: the
PNG carries the gradient, the glow, the glass shapes and the status badge together, and it composites
against a flat background.

That is also why the shell has **no CSS gradient and no VML**. The hero's text half was sampled
across the Figma frame and is a uniform `#FFCFB3` — the gradient exists only inside the PNG. Outlook
therefore renders the hero correctly with no fallback machinery at all, which removes the largest
client-compatibility risk in the original plan.

### 8b. Responsive behaviour, and the one non-obvious rule

Breakpoint is 620px. Below it the card goes full-width, the three nav links are dropped (the logo
and the dashboard pill stay), type shrinks, and the row cells tighten.

**The hero never stacks.** The illustration PNG has the hero card's own rounded corners baked into
its left edge as opaque white. Side by side that is exactly right; stacked, that corner lands
mid-card and shows a white notch against the peach. So the hero keeps two columns at every width
and only rebalances — 42/58 on desktop, 54/46 on mobile, where the text needs the room more.

**The illustration becomes a CSS background below 620px.** This is the fix for a real bug, not a
refinement. (The exact rule — `auto 100%` anchored `left center` on the whole hero — is under *Known
technical constraints* below; the `cover` / `100% 50%` version this subsection first described was
replaced because it cropped the artwork.) The PNG has a fixed 3:2 ratio; the text column's height does not — it grows with the
title, the subtitle, and the OTP pill. When text wins, a centred `<img>` leaves the cell's flat
peach above and below it, and because the PNG carries its own gradient that gap reads as a
discoloured rectangle floating inside the hero. The illustration renders 105px tall at that width,
so any template whose text column exceeds 105px was affected — measured:

| Hero row at 375px | Templates | Dead space before the fix |
|---|---|---|
| 133px | deposit-failed, withdraw-success, withdraw-failed, password-changed | 28px |
| 111px | login-success, login-failed, kyc-approved, kyc-rejected, trade-success, bank-added | 6px |
| 163px | OTP (before the pill was shrunk) | 58px |
| ≤105px | deposit-success, 2fa-enabled, email-verified, bank-removed | none |

As a background scaled to the hero's height, the illustration fills whatever height the text
dictates, so the gap cannot occur by construction. Desktop is untouched: the `<img>` still renders
at its natural 300×200 and Outlook, which ignores `background-image` on a `<td>`, never reaches this
breakpoint.

The OTP pill also shrinks on mobile (`.sm-code`), which brings that hero from 163px down to 105px —
exactly the illustration's height.

**The subtitle shrinks on mobile too (`.sm-subtitle`, 11/17px)** — the rule existed from the first
commit but the element never carried the class until 2026-10-06. With it applied, the four-line
heroes measured 133px above drop to 97px at 375px (withdraw-success, measured with the live dev
assets); the background rule keeps them seamless either way. The 133/111px figures in the table are
from before that change.

**Verified: all 15 templates, individually.** Layout metrics were measured in-browser for every
template at 375px — no horizontal overflow anywhere (`document.scrollWidth` equals the viewport in
all 16 documents, including the escaping probe), row counts match §4 exactly, and the background
swap is active on each. Each was then inspected visually at native resolution. Desktop was checked
at 900px: `<img>` visible at exactly 300×200, hero row exactly 200px, no background applied.

Use `docs/email/index.html` to re-check any of this — it renders all 15 side by side with a width
switcher. It needs to be served over HTTP, not opened from disk, because `file://` blocks iframes:

```bash
python3 -m http.server 4173 --directory docs/email
```

### Known technical constraints (informational)

- **Fonts.** The design specifies IRANYekanXFaNum. Web fonts do not load in Outlook desktop or any
  Gmail client, so the stack is
  `IRANYekanX, -apple-system, BlinkMacSystemFont, Segoe UI, Tahoma, Arial, sans-serif` (every name
  covers Persian or resolves to a vendor Persian pair; never quoted — see the comment above `FONT` in
  the shell), and Outlook is pinned to Tahoma by an `mso` style block. Rendering will differ from
  Figma; this is not fixable.
- **Row gaps.** The design draws each row as a separate pill with an 8px gap, reproduced with
  `border-spacing: 0 8px`. Outlook ignores it and renders the rows flush. Accepted degradation —
  the rows stay legible, they just lose the gaps.
- **The mobile hero.** Below 620px the illustration switches from an `<img>` in its own cell to a
  `background-image` on the **whole hero**, sized `auto 100%` and anchored `left center`. This is
  not a style preference — the rule is forced by the PNG's own geometry. Its left, top and bottom
  edges are gradient, so cropping or abutting any of them shows a hard edge; only the right-hand
  strip, from x=521 of 600, is flat `#FFCFB3`. Scaling to the hero's exact height keeps the top and
  bottom flush at any subtitle length, and anchoring left makes the left crop structurally zero, so
  the artwork can never be reached. Whatever the PNG leaves uncovered on the right is filled by the
  hero's own background colour, which its right edge already matches.

  Two narrower versions of this were tried and both broke, for the same reason: they put the
  background on the illustration **cell**, whose width is a percentage of the viewport while its
  height is set by the text — independent quantities, so no single rule survives every subtitle
  length. `cover` anchored right coupled the horizontal crop to text height and sliced 125px off
  the left at 375px, cutting the wallet and status badge on the four multi-line templates.
  `auto 100%` anchored left saved the artwork but left the crop landing wherever `W/H` put it,
  short of the flat strip, giving a hard vertical seam mid-hero. Spanning the hero removes the
  coupling entirely. Verified across all 15 templates at 375px.
- **RTL.** `dir="rtl"` and explicit right alignment must be set per element; Gmail strips it from
  the document root in some clients. Handled in the shell, not something the PM manages. Note this
  applies to the markdown-generated table too — the CSS inliner must reach `<td>` elements the PM
  produced, not only the ones written by hand in the shell.
- **Outlook desktop** renders with Microsoft Word's engine — no gradients, no rounded corners
  without fallbacks. The hero illustrations are therefore flat PNGs, not CSS.

---

## 8c. Deliverability and QA

### What actually decides whether mail lands in spam

Roughly in order of weight:

1. **Authentication** — SPF, DKIM and DMARC passing *and aligned with the From domain*
2. **Domain and IP reputation** — complaint rate, bounce rate, sending history
3. **Recipient engagement**
4. …then, some way down, content and HTML

A flawless template from an unauthenticated domain goes to spam; a mediocre one from a warm,
DKIM-signed domain reaches the inbox. **Get the DNS records confirmed before spending any more time
on markup.** That is a DevOps task, not a template one.

### The checks worth running

| Check | Tool | Cost |
|---|---|---|
| Spam score + auth in one pass | **mail-tester.com** — send a real message to the address it gives you; returns a SpamAssassin score out of 10 with every triggered rule named | free |
| Rendering across clients | **Litmus** or **Email on Acid**; Outlook 365 and Gmail Android are the risk cases | paid |
| Auth verification | Gmail → "Show original" on a received message | free |
| Ongoing reputation | **Google Postmaster Tools** on the sending domain | free |

Run mail-tester first — it covers content scoring *and* authentication, and takes two minutes.

### Current state of the templates

Audited across all 15 rendered outputs:

| | |
|---|---|
| Images with `alt` | 15 / 15 |
| Tracking pixels, 1×1 images | none |
| ALL-CAPS words, exclamation marks | none |
| `float` / `flex` / `grid` / `position` | none |
| `<title>`, `lang`, `dir`, charset | all present |
| `role="presentation"` on layout tables | yes |
| `<th>` / `<thead>` in output | 0 — flattened at step 1b |
| HTML size | 33 KB (Gmail clips at ~102 KB) |
| Image weight per email | 42 KB |
| `text/plain` part | present, `multipart/alternative` |

### Deliberately absent

- **List-Unsubscribe.** Google's bulk-sender rules target promotional mail. These are transactional;
  an unsubscribe link on a security alert is worse than none.
- **Tracking pixels.** Not needed here, and they cost reputation.

---

## 9. Delivery plan

| Phase | Work | Owner | Status |
|---|---|---|---|
| 1a | Export all assets from Figma, stage them for hosting | Frontend | **done** — `docs/email/cdn/` |
| 1b | Publish the assets to a static host, fill the URLs in | DevOps | **done on dev** (2026-09-28); `Cache-Control`, font CORS and the production bucket outstanding |
| 2 | Build the shell — layout, CSS for markdown-generated tables/headings/lists/OTP fence, RTL | Frontend | **done** — `docs/email/base.html.j2` |
| 3 | Markdown pipeline, CSS inliner, token substitution, `variant` column (§5.1) | Backend | reference impl. supplied |
| 4 | Admin panel: `format="markdown"` + `variant` select (§6) | Frontend | **all five fields done**; the editor follows the stored format, new configs stay HTML until phase 3 and the §8 item 8 migration |
| 5 | Preview endpoint + iframe | Backend + Frontend | not started |
| 6 | Seed the 15 templates from §4, PM review | Frontend + PM | not started |
| 7 | Client testing on Outlook 365 and Gmail Android, colours confirmed against Figma | Frontend | not started |

Phases 3, 4, and 5 can run in parallel now. Phase 4 is roughly half a day rather than the two days
the structured form needed.

### Deliverables in this repo

| File | What it is |
|---|---|
| `docs/email/README.md` | **Handover.** Current state, how to run everything, contracts, open conflicts, gotchas. |
| `docs/email/base.html.j2` | **The shell.** The hardcoded template to hand to the backend. Sendable today — every image is behind an `{% if %}` with a text or colour fallback, so nothing breaks before the CDN exists. Grep `TODO(` for the parts still to fill in. |
| `docs/email/render_reference.py` | Runnable reference implementation of §5.1 — all five steps including the text part — with all 15 templates plus a hostile-input probe as test data. |
| `docs/email/optimize_assets.py` | Regenerates `cdn/hero/*.jpg` from `assets/masters/hero/*.png`. `--check` reports sizes without writing. |
| `docs/email/preview-*.txt` | The `text/plain` part of each template, written beside its HTML preview. |
| `docs/email/index.html` | **Start here.** All 15 side by side with a 375 / 600 / 720 width switcher. Must be served over HTTP — see §8b. |
| `docs/email/preview-*.html` | Rendered output — all 15 templates, plus `preview-escaping-probe.html`. These open fine from disk on their own. |
| `docs/email/cdn/**` | **The upload folder.** 29 files, 384 KB. Publish as-is, set one `assets_base_url`, done. Has its own README for DevOps. |
| `docs/email/assets/**` | Never published — lossless hero masters, `logo.svg`, `logo@3x.png`. Kept for re-exporting only. |

Estimated 2–3 working days across frontend and backend, versus 3–4 for revision 1 and roughly 1 day
for the file-upload approach that does not meet the editing requirement.
