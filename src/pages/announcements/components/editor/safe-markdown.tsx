import type { FC } from 'react';
import type { Theme, SxProps } from '@mui/material/styles';
import type { Components } from 'react-markdown';

import remarkGfm from 'remark-gfm';
import ReactMarkdown from 'react-markdown';

import { Box, Tooltip } from '@mui/material';

import {
  markdownUrlTransform,
  isExternalMarkdownUrl,
  MARKDOWN_ALLOWED_ELEMENTS,
} from '@/domains/announcements/utils/markdown-rules';

// ----------------------------------------------------------------------
// The announcement description, rendered with the user panel's rules (see
// `markdown-rules.ts`): no raw HTML, a fixed element allowlist, https / "/"
// links only. No `dangerouslySetInnerHTML` anywhere on this path.

const REMARK_PLUGINS = [remarkGfm];

const components: Components = {
  a: ({ href, children }) => {
    // `urlTransform` already emptied a disallowed href; show it as plain text.
    if (!href) return <span>{children}</span>;

    if (isExternalMarkdownUrl(href)) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    // An in-app path belongs to the user panel; following it here would move
    // the admin panel instead, so the preview only names where it goes.
    return (
      <Tooltip title={href}>
        <a href={href} onClick={(event) => event.preventDefault()}>
          {children}
        </a>
      </Tooltip>
    );
  },
};

type Props = { markdown: string; sx?: SxProps<Theme> };

export const SafeMarkdown: FC<Props> = ({ markdown, sx }) => (
  <Box
    sx={[
      {
        typography: 'body2',
        wordBreak: 'break-word',
        // Admins type line breaks with Enter; plain markdown would fold them.
        '& p, & li': { m: 0, whiteSpace: 'pre-line' },
        '& p + p, & p + ul, & p + ol, & ul + p, & ol + p': { mt: 1 },
        '& ul, & ol': { m: 0, paddingInlineStart: 3 },
        '& a': { color: 'inherit', fontWeight: 600, textDecoration: 'underline' },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <ReactMarkdown
      remarkPlugins={REMARK_PLUGINS}
      skipHtml
      allowedElements={MARKDOWN_ALLOWED_ELEMENTS}
      unwrapDisallowed
      urlTransform={markdownUrlTransform}
      components={components}
    >
      {markdown}
    </ReactMarkdown>
  </Box>
);
