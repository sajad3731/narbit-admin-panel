import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';

import { Box, LinearProgress } from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface QueryState {
  isPending: boolean;
  isFetching: boolean;
  isPlaceholderData?: boolean;
}

/**
 * How a gift card table shows its data loading:
 * - first load, nothing to show yet: skeleton rows;
 * - new filters or page, previous rows still on screen: those rows dim under the bar,
 *   so nobody acts on a row from the old result;
 * - background refresh (polling, a save elsewhere): the bar only, rows stay usable.
 */
export const getTableLoadState = ({ isPending, isFetching, isPlaceholderData }: QueryState) => ({
  showSkeleton: isPending,
  showBar: isFetching && !isPending,
  stale: Boolean(isPlaceholderData) && isFetching,
});

/** Always 2px tall, so the table never shifts when the bar comes and goes. */
export const TableFetchingBar: FC<{ active: boolean }> = ({ active }) => {
  const { t } = useTranslate('common');

  return (
    <Box sx={{ height: 2, position: 'relative' }}>
      {active && (
        <LinearProgress
          aria-label={t('gift-card.loading')}
          sx={{ position: 'absolute', inset: 0, height: 2 }}
        />
      )}
    </Box>
  );
};

/** For `<TableBody>`: rows from the previous result fade and stop taking clicks. */
export const staleBodySx =
  (stale: boolean): SxProps<Theme> =>
  (theme) => ({
    opacity: stale ? 0.48 : 1,
    pointerEvents: stale ? 'none' : 'auto',
    transition: theme.transitions.create('opacity', {
      duration: theme.transitions.duration.shorter,
    }),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  });
