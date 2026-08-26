import type { ListItemButtonProps } from '@mui/material/ListItemButton';

import { Star } from 'lucide-react';
import { varAlpha } from 'minimal-shared/utils';
import { memo, useCallback } from 'react';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';

import { useTranslate } from '@/locales';

import { toast } from '@/components/snackbar';

import { FAVORITES_LIMIT } from './use-spotlight-favorites';

// ----------------------------------------------------------------------

export type HighlightedText = { text: string; highlight: boolean }[];

type ResultItemProps = Omit<ListItemButtonProps, 'title' | 'onSelect'> & {
  title: HighlightedText;
  path: HighlightedText;
  /** Destination handed back to `onSelect`, query string included. */
  href: string;
  /** Position in the flat result list — what the keyboard highlight counts in. */
  index: number;
  favorite: boolean;
  /** True once the favorites limit is reached — an unstarred row then explains itself instead of starring. */
  favoriteLimitReached: boolean;
  onSelect: (href: string) => void;
  onHighlight: (index: number) => void;
  onToggleFavorite: (href: string) => void;
};

// Memoised, and fed only stable props: pointing at a row re-renders the two rows
// whose `selected` flips instead of the whole list, so the highlight keeps up
// with the pointer.
function ResultItemBase({
  title,
  path,
  href,
  index,
  favorite,
  favoriteLimitReached,
  selected,
  onSelect,
  onHighlight,
  onToggleFavorite,
  sx,
  ...other
}: ResultItemProps) {
  const { t } = useTranslate('common');

  const handleClick = useCallback(() => onSelect(href), [href, onSelect]);

  const handleMouseEnter = useCallback(() => onHighlight(index), [index, onHighlight]);

  const limitMessage = t('spotlight.favorites-limit', { limit: FAVORITES_LIMIT });

  const isBlocked = favoriteLimitReached && !favorite;

  const handleToggleFavorite = useCallback(
    (event: React.MouseEvent) => {
      // The star sits inside the row button — without this, favoriting navigates.
      // The blocked star stays enabled for the same reason: a `disabled` button
      // takes no pointer events, so the click would fall through to the row and
      // open the page instead of explaining why nothing was starred.
      event.stopPropagation();

      if (isBlocked) {
        toast.warning(limitMessage);
        return;
      }

      onToggleFavorite(href);
    },
    [href, isBlocked, limitMessage, onToggleFavorite]
  );

  const starTitle = (() => {
    if (favorite) return t('spotlight.remove-favorite');

    return isBlocked ? limitMessage : t('spotlight.add-favorite');
  })();

  return (
    <ListItemButton
      disableRipple
      selected={selected}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      sx={[
        (theme) => ({
          gap: 1,
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: 'transparent',
          borderBottomColor: theme.vars.palette.divider,
          // MUI fades the background over `shortest` while the border snaps, which
          // reads as a lagging hover. Both land at once, immediately, instead.
          transition: 'none',
          '&:hover, &.Mui-selected': {
            borderRadius: 1,
            borderColor: theme.vars.palette.primary.main,
            backgroundColor: varAlpha(
              theme.vars.palette.primary.mainChannel,
              theme.vars.palette.action.hoverOpacity
            ),
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Tooltip title={starTitle}>
        <Box component="span" sx={{ display: 'inline-flex', flexShrink: 0 }}>
          <IconButton
            size="small"
            aria-label={starTitle}
            aria-pressed={favorite}
            onClick={handleToggleFavorite}
            sx={{
              color: favorite ? 'warning.main' : 'text.actions.disabled',
              ...(isBlocked && { opacity: 0.5 }),
            }}
          >
            <Star size={18} fill={favorite ? 'currentColor' : 'none'} />
          </IconButton>
        </Box>
      </Tooltip>

      <ListItemText
        primary={title.map((part, partIndex) => (
          <Box
            key={partIndex}
            component="span"
            sx={{ ...(part.highlight && { color: 'primary.main' }) }}
          >
            {part.text}
          </Box>
        ))}
      />

      {/* The destination, opposite the title. `ltr` keeps `/a/b?tab=c` readable in Persian. */}
      <Box
        component="span"
        dir="ltr"
        sx={{
          minWidth: 0,
          flexShrink: 1,
          maxWidth: '45%',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textAlign: 'end',
          textOverflow: 'ellipsis',
          typography: 'caption',
          color: 'text.secondary',
        }}
      >
        {path.map((part, partIndex) => (
          <Box
            key={partIndex}
            component="span"
            sx={{
              ...(part.highlight && { color: 'primary.main', fontWeight: 'fontWeightSemiBold' }),
            }}
          >
            {part.text}
          </Box>
        ))}
      </Box>
    </ListItemButton>
  );
}

export const ResultItem = memo(ResultItemBase);
