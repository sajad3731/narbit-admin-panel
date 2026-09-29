import type { StackProps } from '@mui/material/Stack';
import type { SpotlightOption } from './utils';

import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useSpotlightFavorites } from './context';
import { ResultItem } from './result-item';
import { groupOptions, highlightParts } from './utils';

// ----------------------------------------------------------------------
// Grouped rendering of the search results, shared by the ⌘K dialog and the home
// page. The section name lives in the group heading, so the rows carry none.

type SpotlightResultsProps = Omit<StackProps, 'onSelect'> & {
  query: string;
  /** Flat, already-filtered list — the order the keyboard highlight walks. */
  options: SpotlightOption[];
  highlighted: number;
  onSelect: (href: string) => void;
  onHighlight: (index: number) => void;
};

export function SpotlightResults({
  query,
  options,
  highlighted,
  onSelect,
  onHighlight,
  ...other
}: SpotlightResultsProps) {
  const { isFavorite, canAddFavorite, onToggleFavorite } = useSpotlightFavorites();

  // Grouping and match-highlighting both depend only on the query, so they are
  // computed once per search rather than on every pointer move.
  const groups = useMemo(
    () =>
      groupOptions(options).map((group) => ({
        ...group,
        options: group.options.map(({ option, index }) => ({
          index,
          href: option.path,
          title: highlightParts(option.label, query),
          path: highlightParts(option.path, query),
        })),
      })),
    [options, query]
  );

  return (
    <Stack spacing={5} {...other}>
      {groups.map((group) => (
        <Stack key={group.group} spacing={1}>
          <Typography
            variant="subtitle2"
            sx={{
              px: 1,
              color: ({ palette }) => palette.action.disabled,
              fontWeight: 'bold',
            }}
          >
            {group.groupLabel}
          </Typography>

          <Box>
            {group.options.map((row) => (
              <Box key={row.href} data-spotlight-index={row.index}>
                <ResultItem
                  index={row.index}
                  href={row.href}
                  title={row.title}
                  path={row.path}
                  selected={row.index === highlighted}
                  favorite={isFavorite(row.href)}
                  favoriteLimitReached={!canAddFavorite}
                  onSelect={onSelect}
                  onHighlight={onHighlight}
                  onToggleFavorite={onToggleFavorite}
                />
              </Box>
            ))}
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}
