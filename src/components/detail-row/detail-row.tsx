import { Stack, Typography } from '@mui/material';
import type { FC } from 'react';
import type { DetailRowProps } from './types';

export const DetailRow: FC<DetailRowProps> = ({ label, value, typographyProps }) => (
  <Stack
    direction="row"
    sx={{
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
    }}
    className="ss02"
  >
    <Typography
      variant="caption"
      sx={{
        color: 'text.secondary',
        ...typographyProps?.sx,
      }}
    >
      {label}
    </Typography>
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        wordBreak: 'break-all',
        textAlign: 'end',
      }}
    >
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant="caption" dir="ltr" {...typographyProps}>
          {value}
        </Typography>
      ) : (
        value
      )}
    </Stack>
  </Stack>
);
