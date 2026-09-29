import type { StackProps } from '@mui/material/Stack';

import { Star } from 'lucide-react';
import { useMemo } from 'react';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTranslate } from '@/locales';

import { useSpotlightFavorites } from './context';
import { useSpotlightItems } from './use-spotlight-items';

// ----------------------------------------------------------------------
// Starred destinations, pinned above the results as a single scrolling row.
// Clicking a chip navigates; unstarring happens on the star of the matching row
// in the list below. The row ignores the search query on purpose — it is a set
// of shortcuts, not a result group.

type SpotlightFavoritesProps = Omit<StackProps, 'onSelect'> & {
  onSelect: (href: string) => void;
};

export function SpotlightFavorites({ onSelect, ...other }: SpotlightFavoritesProps) {
  const { t } = useTranslate('common');

  const { favorites } = useSpotlightFavorites();

  const items = useSpotlightItems();

  // Resolved against the permission-filtered index, so a destination the current
  // roles can't open is dropped instead of rendering a chip that 403s.
  const options = useMemo(
    () =>
      favorites
        .map((path) => items.find((item) => item.path === path))
        .filter((item) => item !== undefined),
    [favorites, items]
  );

  if (!options.length) return null;

  return (
    <Stack spacing={0.5} {...other}>
      <Typography
        variant="subtitle2"
        sx={{ px: 1, color: 'text.primary', fontWeight: 'fontWeightBold' }}
      >
        {t('spotlight.favorites')}
      </Typography>

      <Stack
        direction="row"
        spacing={2}
        sx={{
          px: 1,
          py: 2,
          overflowX: 'auto',
          scrollbarWidth: 'thin',
        }}
      >
        {options.map((option) => (
          <Chip
            key={option.path}
            clickable
            variant="outlined"
            label={option.label}
            icon={<Star size={14} fill="currentColor" />}
            onClick={() => onSelect(option.path)}
            sx={{ flexShrink: 0, py: 2, '& .MuiChip-icon': { color: 'warning.main' } }}
          />
        ))}
      </Stack>
    </Stack>
  );
}
