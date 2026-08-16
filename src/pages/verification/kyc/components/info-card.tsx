import type { FC, ReactNode } from 'react';

import { Paper, Skeleton, Stack, Typography } from '@mui/material';

// ----------------------------------------------------------------------

interface InfoCardProps {
  icon?: ReactNode;
  title: string;
  text: string;
  loading?: boolean;
}

export const InfoCard: FC<InfoCardProps> = ({ icon, title, text, loading }) => (
  <Paper sx={{ width: '100%', height: 88, p: { xs: 2, md: 0 } }}>
    <Stack
      direction="row"
      sx={{
        columnGap: 2,
        alignItems: 'center',
        justifyContent: { xs: 'left', md: 'center' },
        height: '100%',
      }}
    >
      {icon}
      <Stack direction="column" sx={{ rowGap: 0.5 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {title}
        </Typography>
        {loading ? (
          <Skeleton variant="text" />
        ) : (
          <Typography variant="subtitle1">{text}</Typography>
        )}
      </Stack>
    </Stack>
  </Paper>
);
