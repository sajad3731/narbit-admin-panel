import type { FC } from 'react';
import type { VerticalItemProps } from './type';

import { Stack, Typography } from '@mui/material';

export const VerticalItem: FC<VerticalItemProps> = ({ title, text, badge }) => (
  <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} rowGap={0.5}>
    <Typography variant="caption" color="text.secondary">
      {title}
    </Typography>
    {badge ? (
      <Stack direction="row" alignItems="center" columnGap={1}>
        <Typography variant="body1" fontWeight={600}>
          {text}
        </Typography>
        {badge}
      </Stack>
    ) : (
      <Typography variant="body1" fontWeight={600}>
        {text}
      </Typography>
    )}
  </Stack>
);
