import type { FC } from 'react';
import type { ShowWithLogoProps } from './types';

import { useState, useEffect } from 'react';
import { Box, Stack, Tooltip, Typography, CircularProgress } from '@mui/material';

export const ShowWithLogo: FC<ShowWithLogoProps> = ({
  url,
  name,
  code,
  stackProps,
  maxSize,
  typographyProps,
}) => {
  // استیت برای بررسی لود شدن تصویر
  const [isImgLoaded, setIsImgLoaded] = useState(false);

  // اگر url در طول چرخه حیات کامپوننت تغییر کرد، دوباره لودینگ رو فعال می‌کنیم
  useEffect(() => {
    if (url) {
      setIsImgLoaded(false);
    }
  }, [url]);

  const renderLogo = () => {
    if (!url) return null;

    return (
      <Box
        sx={{
          width: 24,
          height: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {/* تا زمان لود نشدن، اسپینر نمایش داده میشه */}
        {!isImgLoaded && <CircularProgress size={16} />}

        <img
          src={url}
          alt={name || code || 'logo'}
          style={{
            width: '100%',
            height: '100%',
            display: isImgLoaded ? 'block' : 'none',
          }}
          onLoad={() => setIsImgLoaded(true)}
          // اگر عکس به هر دلیلی (مثل 404) لود نشد، اسپینر رو برمی‌داریم تا اینکه تا بی‌نهایت نچرخه
          onError={() => setIsImgLoaded(true)}
        />
      </Box>
    );
  };

  const renderName = () =>
    maxSize && name ? (
      <Tooltip title={name}>
        <Typography
          variant="body2"
          noWrap
          {...typographyProps}
          sx={[
            {
              maxWidth: maxSize,
              textOverflow: 'ellipsis',
            },
            ...(typographyProps?.sx
              ? Array.isArray(typographyProps.sx)
                ? typographyProps.sx
                : [typographyProps.sx]
              : []),
          ]}
        >
          {name || '-'}
        </Typography>
      </Tooltip>
    ) : (
      <Typography
        variant="body2"
        noWrap
        {...typographyProps}
        sx={[
          {
            maxWidth: maxSize,
            textOverflow: 'ellipsis',
          },
          ...(typographyProps?.sx
            ? Array.isArray(typographyProps.sx)
              ? typographyProps.sx
              : [typographyProps.sx]
            : []),
        ]}
      >
        {name || '-'}
      </Typography>
    );

  const renderCode = () =>
    code && (
      <Typography variant="body2" noWrap {...typographyProps}>
        {code}
      </Typography>
    );

  return (
    <Stack
      direction="row"
      {...stackProps}
      sx={[
        {
          gap: 1,
          alignItems: 'center',
        },
        ...(stackProps?.sx ? (Array.isArray(stackProps.sx) ? stackProps.sx : [stackProps.sx]) : []),
      ]}
    >
      {renderLogo()}
      {renderName()}
      {renderCode()}
    </Stack>
  );
};
