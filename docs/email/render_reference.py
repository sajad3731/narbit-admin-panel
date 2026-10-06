"""
Reference implementation of the email render pipeline (spec §5.1).

Not production code — it is the executable definition of the contract, kept
short enough to read in one sitting. The backend should reimplement it in the
real send path; the ORDER of the steps is the part that matters.

    ./.venv/bin/python render_reference.py       # writes preview-*.html + .txt

Dependencies: requirements.txt (jinja2, markdown-it-py, premailer)
"""

from __future__ import annotations

import html
import os
import pathlib
import re
from dataclasses import dataclass
from email.message import EmailMessage

from jinja2 import Environment, FileSystemLoader, select_autoescape
from markdown_it import MarkdownIt
from premailer import transform

# premailer parses CSS through cssutils, which validates against CSS 2.1 and
# logs an ERROR for anything newer. It is a validation complaint, not a failure:
# the declaration is passed through to the output untouched. Silence it so real
# problems stay visible.
import cssutils  # noqa: E402
import logging  # noqa: E402

cssutils.log.setLevel(logging.CRITICAL)

HERE = pathlib.Path(__file__).parent

# The one value the backend configures. Every image field below is a path
# relative to the published `cdn/` folder, resolved against this at render time.
# Locally it points at the folder on disk so the previews load; in production it
# is the CDN origin, e.g. "https://example.com/emails".
#
# The default is relative ON PURPOSE — `index.html` and the local http.server
# harness need it. A relative path is fine in a browser and useless in a mail
# client, which has no document origin to resolve it against, so a preview that
# is going to be SENT (Gmail, Litmus, Email on Acid) must be regenerated with
# the published origin:
#
#     EMAIL_ASSETS_BASE_URL=https://example.com/emails \
#       ./.venv/bin/python render_reference.py
ASSETS_BASE_URL = os.environ.get("EMAIL_ASSETS_BASE_URL", "cdn")

TOKEN_RE = re.compile(r"\{([A-Z0-9_]+)\}")


# ---------------------------------------------------------------------------
# Step 1 — markdown → HTML
# ---------------------------------------------------------------------------
def markdown_to_html(md_source: str) -> str:
    """
    `html=False` is a security control, not a preference: it makes a <script>
    typed into the editor render as escaped text instead of passing through.
    `table` is what turns the PM's label/value rows into <table>, and
    `strikethrough` is the other GFM extension the editor's serializer emits
    (`~~text~~`) — without it the tildes reach the recipient literally.

    Bare URLs are NOT auto-linked. markdown-it's `linkify` needs the extra
    `linkify-it-py` package and is off in the commonmark preset; every mail
    client links a bare URL on its own anyway. Write `[text](url)` for a link.
    """
    md = MarkdownIt("commonmark", {"html": False}).enable(["table", "strikethrough"])
    return flatten_table_head(md.render(md_source))


def flatten_table_head(body_html: str) -> str:
    """
    Turn the forced GFM header row into an ordinary data row.

    GFM has no table syntax without a header, and the editor's toolbar inserts
    tables with `withHeaderRow: true`, so the PM's FIRST label/value pair always
    arrives as `<thead><th>` (spec §3.3). The design has no header row, and a
    screen reader announcing "مقدار, column header" for what is plain data is
    simply wrong.

    Visually this changes nothing — the shell already styles `th` and `td`
    identically — so this is an accessibility fix, not a layout one. The `th`
    rules stay in the stylesheet as a defence in case this pass is ever skipped.

    The rows are merged into a SINGLE `<tbody>` rather than left as two, so the
    output is one plain table — any `tr:first-child` / `tr:last-child` rule added
    to the shell later then means what it says.

    A column alignment (`| :--- |`) makes markdown-it emit
    `<th style="text-align:left">`, so the tag is matched with its attributes
    rather than as a bare `<th>` — a literal match would leave `<th ...>` closed
    by `</td>`.

    Operating on markdown-it's output by pattern replacement is safe here because
    cell content is already HTML-escaped at this point: a literal `</th>` typed
    into the editor arrives as `&lt;/th&gt;` and cannot be hit by these calls.
    """
    # Merge case: a table that has body rows as well as the header.
    body_html = body_html.replace("</thead>\n<tbody>\n", "")
    # Header-only case: `| label | value |` with no further rows, which is most
    # of the 15 — KYC rejected, 2FA, password changed, email verified.
    body_html = body_html.replace("<thead>", "<tbody>").replace("</thead>", "</tbody>")
    return TH_OPEN_RE.sub(r"<td\1>", body_html).replace("</th>", "</td>")


TH_OPEN_RE = re.compile(r"<th(\s[^>]*)?>")


# ---------------------------------------------------------------------------
# Step 2 — token substitution
# ---------------------------------------------------------------------------
def substitute_tokens(body_html: str, values: dict[str, str]) -> str:
    """
    MUST run after step 1, never before.

    Substituting into the markdown source would let a runtime value containing
    `|`, `*`, `_`, `#` or `<` rewrite the PM's table or inject markup. Bank
    labels and user names are user-controlled, so this is a live path. By the
    time we get here the table is already <td> elements and a `|` is just a
    character.

    Every value is escaped. An unknown token is left visible rather than
    silently blanked — a `{FOO}` in a delivered email is a loud bug report; an
    empty cell is a silent one.

    Tokens resolve in TEXT only. Inside a link target markdown-it percent-encodes
    the braces (`[x]({URL})` → `href="%7BURL%7D"`), so a token there is never
    substituted — and must not be, since `quote=False` escaping is not safe
    inside an attribute.
    """
    return resolve_tokens(body_html, values, escape=True)


def resolve_tokens(text: str, values: dict[str, str], *, escape: bool) -> str:
    """
    Single pass, never recursive: a value that itself contains `{OTHER}` is
    inserted as-is and not resolved again.

    `escape=True` is for strings that are already HTML (the body after step 1).
    Plain strings handed to the shell — the hero `code` — take `escape=False`,
    because Jinja's autoescape escapes them once on the way in. Escaping here
    too would deliver `&amp;amp;` to the recipient.
    """

    def replace(match: re.Match[str]) -> str:
        name = match.group(1)
        if name not in values:
            return match.group(0)
        value = str(values[name])
        return html.escape(value, quote=False) if escape else value

    return TOKEN_RE.sub(replace, text)


# ---------------------------------------------------------------------------
# Step 2b — the plain-text alternative
# ---------------------------------------------------------------------------
TABLE_ROW_RE = re.compile(r"^\|(.+)\|\s*$")
TABLE_DELIM_RE = re.compile(r"^\|[\s:|-]+\|\s*$")
# A cell boundary is a pipe the serializer did NOT escape — `\|` is a literal
# pipe inside a cell (spec §5.0).
TABLE_CELL_SPLIT_RE = re.compile(r"(?<!\\)\|")
MD_LINK_RE = re.compile(r"!?\[([^\]]*)\]\(([^)]+)\)")
MD_BLOCK_PREFIX_RE = re.compile(r"^\s{0,3}(#{1,6}\s+|>\s?)")
# One pass over a line, alternatives tried left to right:
#   1. a backslash escape — keep the character, drop the backslash
#   2. an emphasis / strike / code marker — drop it
#   3. `_` only at a word edge — intraword `my_var` is not emphasis in
#      CommonMark, so it stays
MD_INLINE_RE = re.compile(
    r"\\([!-/:-@\[-`{-~])|(\*\*|\*|~~|`)|(?<!\w)(__?)|(__?)(?!\w)"
)
# Splits a line into alternating text / whole-token pieces. Distinct from
# TOKEN_RE, whose capture group is the bare name — splitting on that would drop
# the braces and leave the token unrecognisable to the substitution pass.
TOKEN_SPLIT_RE = re.compile(r"(\{[A-Z0-9_]+\})")


def markdown_to_text(md_source: str, values: dict[str, str]) -> str:
    """
    Build the text/plain part from the PM's markdown SOURCE, not from the HTML.

    Sending HTML with no text alternative trips SpamAssassin's MIME_HTML_ONLY
    and gives text-only clients nothing to show. The markdown the PM already
    wrote is the natural text version — this is the one place where storing
    markdown instead of HTML pays off directly.

    Note the ordering rule from step 2 applies here too, for the same reason:
    the table is parsed into label/value pairs FIRST, and tokens are substituted
    into the result. Substituting first would let a value containing `|` split
    into a phantom column. No escaping is needed — this is plain text.
    """
    out: list[str] = []
    in_fence = False

    for raw in md_source.splitlines():
        line = raw.rstrip()

        if line.strip().startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            out.append(line.strip())
            continue
        if TABLE_DELIM_RE.match(line):
            continue

        row = TABLE_ROW_RE.match(line)
        if row:
            cells = [
                _strip_markdown(c.strip())
                for c in TABLE_CELL_SPLIT_RE.split(row.group(1))
            ]
            if len(cells) == 2:
                out.append(f"{cells[0]}: {cells[1]}")
            else:
                out.append("  ".join(cells))
            continue

        out.append(_strip_markdown(line))

    text = "\n".join(out)
    return resolve_tokens(text, values, escape=False)


def _strip_markdown(line: str) -> str:
    """
    Links become `text (url)`; heading / quote prefixes, emphasis markers and
    the serializer's backslash escapes just go. A trailing backslash is a hard
    line break in markdown and is dropped too.

    Tokens are held out of the emphasis pass. `_` is a markdown emphasis
    character AND a legal character in a token name, so a naive strip turns
    `{USER_NAME}` into `{USERNAME}`, which then matches nothing and is
    delivered to the recipient as a literal brace.
    """
    line = MD_BLOCK_PREFIX_RE.sub("", line)
    if line.endswith("\\") and not line.endswith("\\\\"):
        line = line[:-1].rstrip()
    line = MD_LINK_RE.sub(lambda m: f"{m.group(1)} ({m.group(2)})".strip(), line)
    return "".join(
        part
        if TOKEN_SPLIT_RE.fullmatch(part)
        else MD_INLINE_RE.sub(lambda m: m.group(1) or "", part)
        for part in TOKEN_SPLIT_RE.split(line)
    )


def build_text_part(
    *, title, subtitle, body_markdown, values, settings, code=None
) -> str:
    """Assemble the whole text/plain body: hero, content, footer."""
    blocks = [title]
    if subtitle:
        blocks.append(subtitle)
    if code:
        blocks.append(resolve_tokens(code, values, escape=False))

    body = markdown_to_text(body_markdown, values).strip()
    if body:
        blocks.append(body)

    footer = [
        "-" * 40,
        settings["brand_name"],
        settings.get("support_phone", ""),
        settings.get("support_email", ""),
        settings.get("address", ""),
        settings.get("hours_note", ""),
    ]
    blocks.append("\n".join(f for f in footer if f))

    if settings.get("security_note"):
        blocks.append(settings["security_note"])

    # Collapse the runs of blank lines the block joins can leave behind.
    return re.sub(r"\n{3,}", "\n\n", "\n\n".join(blocks)).strip() + "\n"


# ---------------------------------------------------------------------------
# Step 3 — render the shell
# ---------------------------------------------------------------------------
def render_shell(**context) -> str:
    env = Environment(
        loader=FileSystemLoader(HERE),
        autoescape=select_autoescape(["html", "j2"]),
    )
    return env.get_template("base.html.j2").render(**context)


# ---------------------------------------------------------------------------
# Step 4 — inline the CSS
# ---------------------------------------------------------------------------
def inline_css(document: str) -> str:
    """
    Runs LAST, over the whole document — not over the body fragment.

    The stylesheet lives in the shell, so the body's tags only meet their rules
    once they are inside it. Inlining earlier would mean maintaining the body
    CSS as a second, separate stylesheet.

    remove_classes=False and keep_style_tags=True are both required: the mobile
    layout is @media rules on .sm-* classes, and @media cannot be inlined —
    strip either and the email stops being responsive.

    disable_basic_attributes=['height'] is required too, for a subtler reason.
    Premailer mirrors CSS width/height into the matching HTML attributes, which
    is normally a favour to Outlook. But the fluid hero image carries
    `height:auto`, and mirroring that produces `height="auto"` — not a valid
    HTML attribute value. Outlook reads the attribute in preference to the
    style, fails to parse it, and the image collapses. Blocking the height
    mirror leaves the authored `height="200"` in place, which is what Outlook
    should see.
    """
    return transform(
        document,
        remove_classes=False,
        keep_style_tags=True,
        strip_important=False,
        disable_validation=True,
        disable_basic_attributes=["height"],
    )


# Optional — omit and every client falls back to Tahoma. Relative here for the
# local preview; production needs an absolute https:// URL with CORS enabled.
# Overridable for the same reason as ASSETS_BASE_URL above; set it empty to drop
# the @font-face block entirely.
FONT_URL = os.environ.get("EMAIL_FONT_URL", "fonts/IRANYekanXVF.woff2")


@dataclass(frozen=True)
class RenderedEmail:
    """Both parts of the message. Send them as multipart/alternative."""

    subject: str
    html: str
    text: str

    def as_mime(self, *, sender: str, recipient: str) -> EmailMessage:
        """
        multipart/alternative, text first, HTML second.

        Order is part of the spec, not a preference: clients render the LAST
        part they understand, so HTML must come second or every HTML-capable
        client shows the plain text.
        """
        msg = EmailMessage()
        msg["Subject"] = self.subject
        msg["From"] = sender
        msg["To"] = recipient
        msg.set_content(self.text, subtype="plain", charset="utf-8")
        msg.add_alternative(self.html, subtype="html", charset="utf-8")
        return msg


def render_email(
    *, subject, title, variant, body_markdown, values, settings,
    subtitle=None, code=None, hero_url=None, font_url=FONT_URL,
    assets_base_url=ASSETS_BASE_URL, **extra,
) -> RenderedEmail:
    body = markdown_to_html(body_markdown)
    body = substitute_tokens(body, values)

    # The OTP code is a hero field, not body content, so it is resolved on its
    # own with no markdown pass — it is a bare string, and markdown could only
    # invent formatting nobody wants. It is NOT pre-escaped: the shell's
    # autoescape escapes it exactly once, same as `title` and `subtitle`.
    resolved_code = resolve_tokens(code, values, escape=False) if code else None

    document = render_shell(
        subject=subject,
        title=title,
        subtitle=subtitle,
        code=resolved_code,
        variant=variant,
        hero_url=hero_url,
        font_url=font_url,
        body=body,
        settings=settings,
        assets_base_url=assets_base_url,
        **extra,
    )
    return RenderedEmail(
        subject=subject,
        html=inline_css(document),
        text=build_text_part(
            title=title,
            subtitle=subtitle,
            code=code,
            body_markdown=body_markdown,
            values=values,
            settings=settings,
        ),
    )


# ---------------------------------------------------------------------------
# Sample data — placeholders, spec §3.1 (TODO(copy): real settings record)
# ---------------------------------------------------------------------------
SETTINGS = {
    "brand_name": "ناربیت",
    # Relative paths for the local preview only; production needs absolute
    # https:// URLs on the static host (spec §8 item 1).
    "logo_url": "logo.png",
    "icons": {
        "phone": "contact/phone.png",
        "mail": "contact/mail.png",
        "address": "contact/map-pin.png",
        "hours": "contact/hours.png",
    },
    # Order is right-to-left: index 0 renders rightmost. These lists are
    # ordered to match the Figma frames.
    "nav_links": [
        {"label": "معامله آسان", "url": "https://narbit.example/easy-trade"},
        {"label": "بازارها", "url": "https://narbit.example/markets"},
        {"label": "بلاگ", "url": "https://narbit.example/blog"},
    ],
    "dashboard_cta": {"label": "داشبورد", "url": "https://narbit.example/dashboard"},
    "support_phone": "021-4568795",
    "support_email": "support@example.com",
    "address": "تهران، خیابان شهید فیاضی، پلاک ۳، واحد ۷",
    "hours_note": "۷ روز هفته به صورت ۲۴ ساعته در دسترس هستیم.",
    "app_links": [
        {"label": "کافه بازار", "url": "https://cafebazaar.ir/",
         "icon_url": "app/cafebazaar.png"},
        {"label": "Google Play", "url": "https://play.google.com/",
         "icon_url": "app/google-play.png"},
        {"label": "لینک مستقیم", "url": "https://narbit.example/download",
         "icon_url": "app/android.png"},
        {"label": "وب اپلیکیشن", "url": "https://narbit.example/app",
         "icon_url": "app/pwa.png"},
    ],
    "social_links": [
        {"label": "X", "url": "https://x.com/", "icon_url": "social/x.png"},
        {"label": "Instagram", "url": "https://instagram.com/",
         "icon_url": "social/instagram.png"},
        {"label": "Telegram", "url": "https://telegram.org/",
         "icon_url": "social/telegram.png"},
        {"label": "LinkedIn", "url": "https://linkedin.com/",
         "icon_url": "social/linkedin.png"},
    ],
    "security_note": (
        "در صورتی که این درخواست از سمت شما نبوده است هر چه سریع‌تر با پشتیبانی ناربیت تماس بگیرید."
    ),
}

SAMPLES = [
    # All 15 templates from spec §4, copy transcribed from the Figma frames.
    # `title` / `subtitle` are separate fields because the design places them
    # over the hero gradient — markdown cannot put text on a background.
    {
        "name": "deposit-success",
        "subject": "واریز موفق",
        "title": "واریز موفق",
        "subtitle": "کیف پول شما شارژ شد.",
        "variant": "success",
        "hero_url": "hero/hero-deposit-success.jpg",
        "body_markdown": (
            "| مقدار | {AMOUNT} |\n"
            "| --- | --- |\n"
            "| شماره پیگیری | {TRACKING_CODE} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"AMOUNT": "۱۰,۰۰۰,۰۰۰,۰۰۰ تومان", "TRACKING_CODE": "۰۱۲۳۱۲۳۱۲", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "deposit-failed",
        "subject": "خطا در واریز",
        "title": "خطا در واریز",
        "subtitle": "واریز دستی شما با خطا مواجه شد. لطفا با پشتیبانی تماس بگیرید.",
        "variant": "error",
        "hero_url": "hero/hero-deposit-failed.jpg",
        "body_markdown": (
            "| مقدار | {AMOUNT} |\n"
            "| --- | --- |\n"
            "| شماره پیگیری | {TRACKING_CODE} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"AMOUNT": "۱۰,۰۰۰,۰۰۰,۰۰۰ تومان", "TRACKING_CODE": "۷۹۳۸۷۵۶۳", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "withdraw-success",
        "subject": "برداشت موفق",
        "title": "برداشت موفق",
        "subtitle": "برداشت شما با موفقیت ثبت شد و به زودی به حساب شما واریز خواهد شد.",
        "variant": "success",
        "hero_url": "hero/hero-withdraw-success.jpg",
        "body_markdown": (
            "| مقدار | {AMOUNT} |\n"
            "| --- | --- |\n"
            "| کارمزد | {FEE} |\n"
            "| شماره حساب مقصد | {DEST_ACCOUNT} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"AMOUNT": "۱۰,۰۰۰,۰۰۰,۰۰۰ تومان", "FEE": "۲۵,۰۰۰ تومان", "DEST_ACCOUNT": "۶۲۷۴۱۲۱۲۰۷۹۶۵۴۴۳", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "withdraw-failed",
        "subject": "خطا در برداشت",
        "title": "خطا در برداشت",
        "subtitle": "برداشت شما با خطا مواجه شد. مبلغ برداشتی به کیف پول شما بازگردانده می‌شود.",
        "variant": "error",
        "hero_url": "hero/hero-withdraw-failed.jpg",
        "body_markdown": (
            "| مقدار | {AMOUNT} |\n"
            "| --- | --- |\n"
            "| شماره حساب مقصد | {DEST_ACCOUNT} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"AMOUNT": "۱۰,۰۰۰,۰۰۰,۰۰۰ تومان", "DEST_ACCOUNT": "۶۲۷۴۱۲۱۲۰۷۹۶۵۴۴۳", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "login-success",
        "subject": "ورود موفق",
        "title": "ورود موفق",
        "subtitle": "ورود شما با موفقیت انجام شد.",
        "variant": "success",
        "hero_url": "hero/hero-login-success.jpg",
        "body_markdown": (
            "| دستگاه | {DEVICE} |\n"
            "| --- | --- |\n"
            "| مرورگر | {BROWSER} |\n"
            "| موقعیت مکانی | {LOCATION} |\n"
            "| تاریخ | {CREATED_AT} |\n"
        ),
        "values": {"DEVICE": "آیفون ۱۷", "BROWSER": "Safari 20.3", "LOCATION": "ایران، تهران", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "login-failed",
        "subject": "ورود ناموفق",
        "title": "ورود ناموفق",
        "subtitle": "یک تلاش برای ورود ناموفق به حساب شما اتفاق افتاده است.",
        "variant": "error",
        "hero_url": "hero/hero-login-failed.jpg",
        "body_markdown": (
            "| دستگاه | {DEVICE} |\n"
            "| --- | --- |\n"
            "| مرورگر | {BROWSER} |\n"
            "| موقعیت مکانی | {LOCATION} |\n"
            "| تاریخ | {CREATED_AT} |\n"
        ),
        "values": {"DEVICE": "آیفون ۱۷", "BROWSER": "Safari 20.3", "LOCATION": "ایران، تهران", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "kyc-approved",
        "subject": "تایید احراز هویت",
        "title": "تایید احراز هویت",
        "subtitle": "احراز هویت سطح یک شما با موفقیت تایید شد.",
        "variant": "success",
        "hero_url": "hero/hero-kyc-approved.jpg",
        "body_markdown": "",
        "values": {},
    },
    {
        "name": "kyc-rejected",
        "subject": "رد احراز هویت",
        "title": "رد احراز هویت",
        "subtitle": "متاسفانه احراز هویت سطح دو شما رد شد.",
        "variant": "error",
        "hero_url": "hero/hero-kyc-rejected.jpg",
        "body_markdown": (
            "| دلیل رد | {REJECT_REASON} |\n"
            "| --- | --- |\n"
        ),
        "values": {"REJECT_REASON": "تصویر کارت ملی ناخوانا است"},
    },
    {
        "name": "2fa-enabled",
        "subject": "ورود دو عاملی فعال شد",
        "title": "ورود دو عاملی فعال شد",
        "subtitle": None,
        "variant": "success",
        "hero_url": "hero/hero-2fa-enabled.jpg",
        "body_markdown": (
            "| تاریخ ثبت | {CREATED_AT} |\n"
            "| --- | --- |\n"
        ),
        "values": {"CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "password-changed",
        "subject": "رمز عبور تغییر کرد",
        "title": "رمز عبور تغییر کرد",
        "subtitle": "به دلایل امنیتی با تغییر رمز عبور تا مدت ۲۴ ساعت شما قادر به برداشت نخواهید بود.",
        "variant": "info",
        "hero_url": "hero/hero-password-changed.jpg",
        "body_markdown": (
            "| تاریخ ثبت | {CREATED_AT} |\n"
            "| --- | --- |\n"
        ),
        "values": {"CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "trade-success",
        "subject": "معامله موفق",
        "title": "معامله موفق",
        "subtitle": "معامله شما با موفقیت انجام شد.",
        "variant": "success",
        "hero_url": "hero/hero-trade-success.jpg",
        "body_markdown": (
            "| پرداختی | {PAID} |\n"
            "| --- | --- |\n"
            "| دریافتی | {RECEIVED} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"PAID": "100 USDT", "RECEIVED": "۱۱۰۲۹۰ XRP", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "email-verified",
        "subject": "تایید ایمیل",
        "title": "تایید ایمیل",
        "subtitle": "ایمیل شما تایید شد.",
        "variant": "success",
        "hero_url": "hero/hero-email-verified.jpg",
        "body_markdown": (
            "| تاریخ ثبت | {CREATED_AT} |\n"
            "| --- | --- |\n"
        ),
        "values": {"CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "bank-added",
        "subject": "حساب بانکی جدید",
        "title": "حساب بانکی جدید",
        "subtitle": "یک حساب بانکی جدید به حساب‌های شما اضافه شد.",
        "variant": "success",
        "hero_url": "hero/hero-bank-added.jpg",
        "body_markdown": (
            "| بانک | {BANK} |\n"
            "| --- | --- |\n"
            "| شماره کارت | {CARD_NUMBER} |\n"
            "| شماره شبا | {IBAN} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"BANK": "سامان", "CARD_NUMBER": "۶۲۱۹ - ۸۶۱۹ - ۱۰۱۲ - ۰۲۹۳", "IBAN": "IR590560611828005235769201", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    {
        "name": "bank-removed",
        "subject": "حذف حساب بانکی",
        "title": "حذف حساب بانکی",
        "subtitle": "حساب بانکی زیر حذف شد.",
        "variant": "info",
        "hero_url": "hero/hero-bank-removed.jpg",
        "body_markdown": (
            "| بانک | {BANK} |\n"
            "| --- | --- |\n"
            "| شماره کارت | {CARD_NUMBER} |\n"
            "| شماره شبا | {IBAN} |\n"
            "| تاریخ ثبت | {CREATED_AT} |\n"
        ),
        "values": {"BANK": "سامان", "CARD_NUMBER": "۶۲۱۹ - ۸۶۱۹ - ۱۰۱۲ - ۰۲۹۳", "IBAN": "IR590560611828005235769201", "CREATED_AT": "۱۴۰۸/۴/۱۲ - ۲۳:۱۲"},
    },
    # 15 — OTP. The one genuine exception: no rows, no body. The code goes in
    # the hero via its own field, in a tinted pill under the title.
    {
        "name": "otp",
        "subject": "رمز یکبار مصرف",
        "title": "رمز یکبار مصرف",
        "subtitle": None,
        "code": "{OTP_CODE}",
        "variant": "info",
        "hero_url": "hero/hero-otp.jpg",
        "body_markdown": "",
        "values": {"OTP_CODE": "۵۴۷۵۳۳"},
    },
    # NOT a template — a security probe, kept out of the presentable previews.
    # Every value below is hostile input of the kind a real runtime value could
    # carry (names and bank labels are user-controlled). In the rendered output
    # all of it must appear as literal text:
    #
    #   <script>  must not execute      → step 1 runs with raw HTML disabled
    #   |         must not add a column → step 2 runs AFTER the markdown pass
    #   **        must not go bold      → same reason
    #   &, <      in the hero code pill → escaped ONCE (no `&amp;amp;`)
    #   \|        in a label            → a literal pipe in both parts
    #
    # If this preview ever renders bold text, a stray table column, an alert,
    # or a double-escaped entity, the pipeline order in §5.1 has been broken.
    {
        "name": "escaping-probe",
        "subject": "پروب امنیتی",
        "title": "Escaping probe",
        "subtitle": "Every value below must render as literal text.",
        "variant": "error",
        "hero_url": "hero/hero-kyc-rejected.jpg",
        "code": "{PROBE_CODE}",
        "body_markdown": (
            "کاربر: {USER_NAME}\n\n"
            "| بانک | {BANK_LABEL} |\n"
            "| --- | --- |\n"
            "| کارت \\| شبا | {NOTE} |\n"
        ),
        "values": {
            "USER_NAME": "<script>alert(1)</script> | ** علی",
            "BANK_LABEL": "سامان | ملت",
            "NOTE": "<img src=x onerror=alert(2)> **bold?**",
            "PROBE_CODE": "1&2<3",
        },
    },
]


if __name__ == "__main__":
    for sample in SAMPLES:
        out = render_email(
            subject=sample["subject"],
            title=sample["title"],
            subtitle=sample.get("subtitle"),
            code=sample.get("code"),
            variant=sample["variant"],
            # TODO(assets): per-template illustration, once hosted
            hero_url=sample.get("hero_url"),
            body_markdown=sample["body_markdown"],
            values=sample["values"],
            settings=SETTINGS,
        )
        path = HERE / f"preview-{sample['name']}.html"
        path.write_text(out.html, encoding="utf-8")
        txt = HERE / f"preview-{sample['name']}.txt"
        txt.write_text(out.text, encoding="utf-8")
        print(f"{path.name:34} {len(out.html):>6} B html  {len(out.text):>5} B text")
