import { Stack, Typography } from '@mui/material';
import type { FC } from 'react';
import type { DetailRowProps } from './types';

export const DetailRow: FC<DetailRowProps> = ({ label, value }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Stack direction="row" alignItems="center" sx={{ wordBreak: 'break-all', textAlign: 'end' }}>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant="caption" dir="ltr">
          {value}
        </Typography>
      ) : (
        value
      )}
    </Stack>
  </Stack>
);
