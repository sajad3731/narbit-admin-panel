import type { FC } from 'react';
import type { LoadingSectionProps } from './types';

import { Stack, CircularProgress } from '@mui/material';

export const LoadingSection: FC<LoadingSectionProps> = ({
  show,
  stackProps,
  circularProgressProps,
}) => {
  // eslint-disable-next-line react/jsx-no-useless-fragment
  if (!show) return <></>;

  return (
    <Stack
      {...stackProps}
      sx={[
        {
          position: 'absolute',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          width: '100%',
          backdropFilter: 'blur(2px)',
          inset: 0,
          zIndex: 10,
          ...stackProps?.sx,
        },
        ...(stackProps?.sx ? (Array.isArray(stackProps.sx) ? stackProps.sx : [stackProps.sx]) : []),
      ]}
    >
      <CircularProgress {...circularProgressProps} />
    </Stack>
  );
};
