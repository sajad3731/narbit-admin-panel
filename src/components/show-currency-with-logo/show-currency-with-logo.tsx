import type { FC } from 'react';
import type { ShowCurrencyWithLogoProps } from './types';

import { Box, Stack, Tooltip, Typography } from '@mui/material';

export const ShowCurrencyWithLogo: FC<ShowCurrencyWithLogoProps> = ({
  url,
  name,
  code,
  stackProps,
  maxSize,
}) => {
  const renderLogo = () =>
    url && (
      <Box sx={{ width: 24, height: 24 }}>
        <img src={url} style={{ width: '100%', height: '100%' }} />
      </Box>
    );

  const renderName = () =>
    maxSize && name ? (
      <Tooltip title={name}>
        <Typography variant="body2" noWrap maxWidth={maxSize} textOverflow="ellipsis">
          {name || '-'}
        </Typography>
      </Tooltip>
    ) : (
      <Typography variant="body2" noWrap maxWidth={maxSize} textOverflow="ellipsis">
        {name || '-'}
      </Typography>
    );

  const renderCode = () =>
    code && (
      <Typography variant="body2" noWrap>
        {code}
      </Typography>
    );

  return (
    <Stack direction="row" gap={1} alignItems="center" {...stackProps}>
      {renderLogo()}
      {renderName()}
      {renderCode()}
    </Stack>
  );
};
