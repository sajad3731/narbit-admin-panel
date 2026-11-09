import type { FC, ReactNode } from 'react';
import type { Theme, SxProps } from '@mui/material/styles';

import { Box, Paper, Stack, Typography } from '@mui/material';

// ----------------------------------------------------------------------

/**
 * Lines a table's outer cells up with the card's 20px padding, so header,
 * rows and pagination share one edge.
 */
export const paddedTableSx: SxProps<Theme> = {
  '& .MuiTableCell-root': { py: 1.25 },
  '& .MuiTableCell-root:first-of-type': { paddingInlineStart: 2.5 },
  '& .MuiTableCell-root:last-of-type': { paddingInlineEnd: 2.5 },
  '& .MuiTablePagination-root': { px: 1 },
};

type Props = {
  title: string;
  /** Right of the title, e.g. a count. */
  meta?: ReactNode;
  children: ReactNode;
};

/** An outlined card with a titled header and a full-bleed table body. */
export const AudienceCard: FC<Props> = ({ title, meta, children }) => (
  <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
    <Stack
      direction="row"
      spacing={1.5}
      sx={{
        px: 2.5,
        py: 1.75,
        alignItems: 'center',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography variant="subtitle2" component="h3" sx={{ flex: 1 }}>
        {title}
      </Typography>
      {meta}
    </Stack>
    <Box sx={paddedTableSx}>{children}</Box>
  </Paper>
);
