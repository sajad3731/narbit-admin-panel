import { type FC } from 'react';

import { Box, Chip, Stack, useTheme, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

interface BannerCardProps {
  label?: string | null;
  count?: string | number | null;
  isActive?: boolean;
}

export const BannerCard: FC<BannerCardProps> = ({ label, count, isActive }) => {
  const { t } = useTranslate();
  const theme = useTheme();

  //   const statusMapper: Record<any, any> = {
  //     enable: <Chip label={t('active')} color="success" />,
  //     disable: <Chip label={t('not-active')} color="black" />,
  //   };

  return (
    <Box color={theme.palette.background.default} p={3}>
      <Typography>{label}</Typography>
      <Stack direction="row" alignItems="center" justifyContent="start" gap={1.25}>
        <Chip label={`${count} ${t('banner')}`} color="black" />
        {isActive ? (
          <Chip label={t('active')} color="success" />
        ) : (
          <Chip label={t('not-active')} color="black" />
        )}
      </Stack>
    </Box>
  );
};
