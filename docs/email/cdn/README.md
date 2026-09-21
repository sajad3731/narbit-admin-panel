# Email assets — hosting handover

**Publish this folder as-is. 384 KB, 29 files.** Keep the directory structure —
the paths are referenced by name in the template config.

Full context: [`docs/email-notification-templates.md`](../../email-notification-templates.md) §8.

```
cdn/
  logo.png                  header + footer logo
  hero/*.jpg                15 illustrations, one per template
  contact/*.png             4 footer glyphs — phone, mail, map-pin, hours
  app/*.png                 4 app-store icons
  social/*.png              4 social icons
  fonts/*.woff2             optional, see §3
```

Everything in this folder is meant to be public. Nothing else in the repo needs
to be — the lossless hero masters and the design-reference SVG live in
`../assets/` and must **not** be published (see §2).

---

## 1. Wiring it in — one value

The template resolves every image path against a single base URL, so publishing
this folder and setting one config value wires up all 29 files:

```
assets_base_url = https://storage.example.com/narbitprodpub/media/static
```

```
hero_url = hero/hero-deposit-success.jpg
  → https://storage.example.com/narbitprodpub/media/static/hero/hero-deposit-success.jpg
```

Moving to a different host later is that one value, not 29 config edits. A field
containing `//` is treated as a full URL and passed through untouched, so a
single asset can still be pointed elsewhere without touching the base.

### Status — published, checked 2026-09-21

**All 29 files are live and byte-identical to this folder**, `.jpg` and `.woff2`
included, so the extension filter that held the heroes back on dev is gone. Each
returns `200` with the right `Content-Type`, no redirect and no `Set-Cookie`.

**The bucket holds this folder's contents, not a `cdn/` directory.** The base URL
therefore ends at `media/static` and the short paths hang directly off it — there
is no `cdn/` segment as there was on dev. That also means these files share a
namespace with every other static on the bucket, so §4's versioning rule matters
more than usual: `logo.png` is a name somebody else could plausibly take.

Two things still outstanding on the host, neither blocking a send:

- **No `Cache-Control` header** on the objects (§4 asks for
  `public, max-age=31536000, immutable`). Mail clients fetch these long after send.
- **No `Access-Control-Allow-Origin` on `fonts/IRANYekanXVF.woff2`**, so the web
  font does not load cross-origin. Per §3 that is optional — every client falls
  back to Tahoma, which the template declares outright.

Responses carry `content-encoding: aws-chunked`, a Ceph/RGW artifact. Bytes arrive
intact — noted only so it is not mistaken for a fault later.

The per-template `hero_url` mapping is in spec §4. Everything else
(`settings.logo_url`, `settings.icons.*`, `app_links[].icon_url`,
`social_links[].icon_url`, `font_url`) is in the global settings record, spec §3.1.

**If the base URL is ever unset, the emails still send.** Every image sits behind
an `{% if %}` with a fallback — text wordmark for the logo, a flat hero,
label-only cards for the app links.

## 2. Do NOT publish

| File | Why |
|---|---|
| `../assets/masters/hero/*.png` (1.7 MB) | Lossless masters. Re-export from these if a hero changes; never link them — 7× the size of the `.jpg` for no visible gain. |
| `../assets/logo.svg` | Design reference. SVG does not render in Outlook, Gmail, or Yahoo. |
| `../assets/logo@3x.png` | The mark alone, without the wordmark. Unused by the template. |

They are deliberately outside this folder so a `sync` of `cdn/` cannot pick them
up by accident.

## 3. Optional: the web font

`fonts/IRANYekanXVF.woff2` (96 KB) needs an `Access-Control-Allow-Origin: *`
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

then update that template's `hero_url`. Overwriting leaves CDN edges and Gmail's
image proxy serving a mix of old and new for weeks, with no way to tell which
recipient saw which.

---

## 5. Two ways to host it

### Object storage + CDN — recommended

Any S3-compatible bucket (ArvanCloud, Liara, MinIO) with public read. Cheapest,
permanent, and independent of backend deploys. Run from inside `cdn/`:

```bash
aws s3 sync . s3://narbit-email-assets/ --exclude "README.md" \
  --cache-control "public, max-age=31536000, immutable" --acl public-read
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

## 6. Verify before signing off

```bash
curl -sI https://<base>/hero/hero-deposit-success.jpg
```

Check:

- `200`, not `301`/`302`
- `Content-Type: image/jpeg`
- `Cache-Control` contains `immutable` or a long `max-age`
- No `Set-Cookie`
- Works in a private window with no session

To check all 29 at once, run from inside this folder with `BASE` set to the
published base URL:

```bash
find . -type f ! -name README.md | sed 's|^\./||' | sort | while read -r f; do
  printf '%s  %s\n' "$(curl -sS -o /dev/null -w '%{http_code} %{content_type}' "$BASE/$f")" "$f"
done
```

Then send one real email to a Gmail account and confirm the images appear without
clicking "display images below" — Gmail shows them by default only when the host
looks legitimate to its proxy.
