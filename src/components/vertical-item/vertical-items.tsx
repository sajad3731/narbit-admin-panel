import type { FC } from 'react';
import type { VerticalItemProps } from './type';

import { Stack, Typography } from '@mui/material';

export const VerticalItem: FC<VerticalItemProps> = ({ title, text, badge }) => (
  <Stack
    direction="column"
    sx={{
      alignItems: { xs: 'center', sm: 'start' },
      rowGap: 0.5,
    }}
    className="ss02"
  >
    <Typography
      variant="caption"
      sx={{
        color: 'text.secondary',
      }}
    >
      {title}
    </Typography>
    {badge ? (
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          columnGap: 1,
        }}
      >
        <Typography
          component="div"
          variant="body1"
          sx={{
            fontWeight: 600,
            maxWidth: '50%',
          }}
        >
          {text}
        </Typography>
        {badge}
      </Stack>
    ) : (
      // A div, not a p: `text` may be a chip or a copyable value, and those
      // render elements a paragraph cannot legally contain.
      <Typography
        component="div"
        variant="body1"
        sx={{
          fontWeight: 600,
        }}
      >
        {text}
      </Typography>
    )}
  </Stack>
);
