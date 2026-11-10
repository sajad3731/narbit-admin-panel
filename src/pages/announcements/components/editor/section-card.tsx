import type { FC, ReactNode } from 'react';
import type { EditorSectionKey } from './editor-sections';

import { Box, Paper, Stack, Typography } from '@mui/material';

import { EDITOR_SECTIONS, sectionAnchorId } from './editor-sections';
import { varAlpha } from 'minimal-shared/utils';

// ----------------------------------------------------------------------

type Props = {
  section: EditorSectionKey;
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
};

/** One numbered block of the editor, so every section reads the same way. */
export const SectionCard: FC<Props> = ({ section, title, subtitle, action, children }) => {
  const index = EDITOR_SECTIONS.findIndex((s) => s.key === section);
  const Icon = EDITOR_SECTIONS[index].icon;
  const headingId = `${sectionAnchorId(section)}-title`;

  return (
    <Paper
      component="section"
      id={sectionAnchorId(section)}
      tabIndex={-1}
      aria-labelledby={headingId}
      sx={{
        p: { xs: 2.5, md: 3 },
        // Clear the sticky header when jumped to from the section nav.
        scrollMarginTop: 96,
        '&:focus-visible': { outline: 'none' },
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, alignItems: { sm: 'flex-start' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', minWidth: 0 }}>
          <Box
            aria-hidden
            sx={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: 1,
              display: 'grid',
              placeItems: 'center',
              // A tint of primary, not `primary.lighter`: that stays pale in dark mode.
              bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
              color: 'primary.main',
            }}
          >
            <Icon size={18} />
          </Box>
          <Stack spacing={0.25} sx={{ minWidth: 0 }}>
            <Typography variant="h6" component="h2" id={headingId}>
              <Box
                component="span"
                className="ss02"
                sx={{ color: 'text.disabled', marginInlineEnd: 1 }}
              >
                {index + 1}.
              </Box>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            )}
          </Stack>
        </Stack>
        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Stack>
      {children}
    </Paper>
  );
};
