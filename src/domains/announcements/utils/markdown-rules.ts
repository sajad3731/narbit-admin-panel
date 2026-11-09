// The announcement markdown contract (spec §7). The user panel renders with the
// same rules; keep both copies identical so the admin preview is what users see:
//   • react-markdown, no rehype-raw, `skipHtml`
//   • remark-gfm (for ~~strike~~ — CommonMark has no strikethrough)
//   • only the elements below; anything else is unwrapped to its text
//   • links: `https:` or a same-origin path; everything else loses its href
//   • external links open in a new tab with rel="noopener noreferrer"
//   • a single newline is a line break (`white-space: pre-line` on p / li)

export const DESCRIPTION_MAX_LENGTH = 5000;

export const MARKDOWN_ALLOWED_ELEMENTS = ['p', 'br', 'strong', 'em', 'del', 'ul', 'ol', 'li', 'a'];

/**
 * `https:` URLs and paths starting with a single `/`. `//host` is a
 * protocol-relative URL to another site and `/\host` is read the same way by
 * browsers, so neither counts as a path.
 */
export function isAllowedMarkdownUrl(url: string): boolean {
  const value = url.trim();
  if (value.startsWith('/')) return !value.startsWith('//') && !value.startsWith('/\\');

  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export const isExternalMarkdownUrl = (url: string) => !url.trim().startsWith('/');

/** react-markdown `urlTransform`: an empty string drops the attribute. */
export const markdownUrlTransform = (url: string) => (isAllowedMarkdownUrl(url) ? url : '');

// ----------------------------------------------------------------------
// Save-time checks, mirroring the backend (V-21, V-22) so the admin sees the
// problem on the field instead of as a toast.

const TAG_LIKE = /<\/?[a-zA-Z!?][^>]*>?/;

export const containsTagLike = (markdown: string) => TAG_LIKE.test(markdown);

// `[text](url "title")` and `[text]: url` reference definitions.
const INLINE_LINK = /\]\(\s*<?([^)\s>]*)>?(?:\s+["'(][^)]*)?\)/g;
const REFERENCE_LINK = /^\s{0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm;

export function findDisallowedLinks(markdown: string): string[] {
  const urls = [
    ...Array.from(markdown.matchAll(INLINE_LINK), (m) => m[1]),
    ...Array.from(markdown.matchAll(REFERENCE_LINK), (m) => m[1]),
  ];
  return urls.filter((url) => !isAllowedMarkdownUrl(url));
}
