# Email assets — hosting handover

For whoever publishes these files. **280 KB, 28 files.** Nothing else in the email
work is blocked once they are up.

Full context: [`docs/email-notification-templates.md`](../../email-notification-templates.md) §8.

---

## 1. Publish these

```
hero/hero-2fa-enabled.jpg          hero/hero-login-success.jpg
hero/hero-bank-added.jpg           hero/hero-otp.jpg
hero/hero-bank-removed.jpg         hero/hero-password-changed.jpg
hero/hero-deposit-failed.jpg       hero/hero-trade-success.jpg
hero/hero-deposit-success.jpg      hero/hero-withdraw-failed.jpg
hero/hero-email-verified.jpg       hero/hero-withdraw-success.jpg
hero/hero-kyc-approved.jpg
hero/hero-kyc-rejected.jpg
hero/hero-login-failed.jpg         ← 15 files, 228 KB

logo-lockup@3x.png                 ← header + footer logo

contact/phone.png   contact/mail.png   contact/map-pin.png   contact/hours.png
app/cafebazaar.png  app/google-play.png  app/android.png     app/pwa.png
social/x.png        social/instagram.png  social/telegram.png  social/linkedin.png
```

Keep the directory structure. The filenames are referenced by name in the seed
config, so renaming means editing the config too.

## 2. Do NOT publish these

| File | Why |
|---|---|
| `hero/*.png` (1.7 MB) | Lossless masters. Re-export from these if a hero changes; never link them from an email — they are 7× the size of the `.jpg` for no visible gain. |
| `logo.svg` | Design reference. SVG does not render in Outlook, Gmail, or Yahoo. |
| `logo@3x.png` | The mark alone, without the wordmark. Unused by the template. |

## 3. Optional: the web font

`fonts/IRANYekanXVF.woff2` (96 KB) needs a `Access-Control-Allow-Origin: *`
header to load at all. Even then only Apple Mail and a few minor clients honour
it — Outlook and Gmail always fall back to Tahoma, which the template declares
outright.

**Skip it if CORS is any friction.** Nothing breaks; the emails look the same in
the clients that matter.

---

## 4. What the host must guarantee

Email clients fetch these from the recipient's machine, potentially years after
the message was sent. That drives every requirement below.

- **HTTPS, publicly readable.** No auth, no cookies, no session. The recipient's
  mail client has no login.
- **No redirects.** Several clients refuse to follow them for images.
- **No hotlink / referrer protection.** Gmail proxies images through
  `googleusercontent.com`; Outlook sends no referrer at all. Referrer rules block
  both.
- **Permanent URLs.** A delivered email points at that URL forever. If it 404s in
  2028, every email ever sent shows a broken image.
- **Long cache headers.** `Cache-Control: public, max-age=31536000, immutable`.

### The versioning rule

**Never overwrite an image in place.** To change one, publish a new filename:

```
hero-deposit-success.jpg      →   hero-deposit-success.v2.jpg
```

then update the config (§6). Overwriting leaves CDN edges and Gmail's image proxy
serving a mix of old and new for weeks, with no way to tell which recipient saw
which.

---

## 5. Two ways to host it

### Object storage + CDN — recommended

Any S3-compatible bucket (ArvanCloud, Liara, MinIO) with public read. Cheapest,
permanent, and independent of backend deploys.

```bash
aws s3 sync . s3://narbit-email-assets/ \
  --exclude "*.md" --exclude "hero/*.png" \
  --exclude "logo.svg" --exclude "logo@3x.png" \
  --cache-control "public, max-age=31536000, immutable" \
  --acl public-read
```

### Existing nginx

`nginx/nginx.conf` already serves static with immutable caching. Use a **separate
location** — `/assets/` is taken by Vite's hashed build output and a collision
would be hard to debug.

```nginx
location /email-assets/ {
    alias /usr/share/nginx/email-assets/;
    expires max;
    add_header Cache-Control "public, immutable";
    try_files $uri =404;
}
```

Serving from the backend application also works but couples image delivery to app
uptime and spends application workers on static bytes. Prefer either option above.

---

## 6. Wiring the URLs in

Nothing is hardcoded in `base.html.j2`. Once the files are up, fill these in and
every template picks them up — no deploy, no code change.

| Config field | Value |
|---|---|
| `settings.logo_url` | `<base>/logo-lockup@3x.png` |
| `settings.icons.phone` / `.mail` / `.address` / `.hours` | `<base>/contact/*.png` |
| `app_links[].icon_url` | `<base>/app/*.png` |
| `social_links[].icon_url` | `<base>/social/*.png` |
| `hero_url` (per template) | `<base>/hero/hero-<name>.jpg` — mapping in spec §4 |
| `font_url` | `<base>/fonts/IRANYekanXVF.woff2`, or omit |

`settings.*` live in the global settings record (spec §3.1); `hero_url` is
per-template (spec §3.2).

Until they are filled in, **the emails still send.** Every image sits behind an
`{% if %}` with a text or colour fallback — text wordmark for the logo, a flat
hero, label-only cards for the app links. Ship and fill these in after.

---

## 7. Verify before signing off

```bash
curl -sI https://<base>/hero/hero-deposit-success.jpg
```

Check:

- `200`, not `301`/`302`
- `Content-Type: image/jpeg`
- `Cache-Control` contains `immutable` or a long `max-age`
- No `Set-Cookie`
- Works in a private window with no session

Then send one real email to a Gmail account and confirm the images appear without
clicking "display images below" — Gmail shows them by default only when the host
looks legitimate to its proxy.
