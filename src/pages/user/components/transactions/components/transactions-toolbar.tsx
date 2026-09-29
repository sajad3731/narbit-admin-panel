import type { FC, ReactNode } from 'react';

import { Grid } from '@mui/material';

// ----------------------------------------------------------------------

interface TransactionsToolbarProps {
  /** The segmented instrument picker, which the direction above owns. */
  segments: ReactNode;
  /** Whatever the active panel filters by — chips for rewards, fields elsewhere. */
  children?: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * One row shared by every panel: the segmented control at the start and the
 * panel's own filters filling the rest, wrapping onto its own line when there
 * is no room for both.
 */
export const TransactionsToolbar: FC<TransactionsToolbarProps> = ({ segments, children }) => (
  <Grid
    container
    spacing={2}
    sx={{
      py: 3,
      px: { xs: 1, md: 2 },
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    }}
  >
    <Grid size={{ xs: 12, lg: 'auto' }}>{segments}</Grid>
    <Grid size={{ xs: 12, lg: 'grow' }}>{children}</Grid>
  </Grid>
);
