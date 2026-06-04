import type { FC, MouseEventHandler } from 'react';

import { Box, Chip, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

interface BannerCardProps {
  label?: string | null;
  count?: string | number | null;
  status?: string | null;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export const BannerCard: FC<BannerCardProps> = ({ label, count, status, onClick }) => {
  const { t } = useTranslate();

  const statusMapper: Record<any, any> = {
    enable: <Chip size="small" label={t('active')} color="success" />,
    disable: <Chip size="small" label={t('not-active')} color="default" />,
  };

  return (
    <Box
      p={3}
      onClick={onClick}
      sx={{
        height: 110,
        borderRadius: 2,
        cursor: 'pointer',
      }}
      bgcolor="background.neutral"
    >
      <Typography color="textPrimary" variant="h5" mb={1.25}>
        {label}
      </Typography>
      <Stack direction="row" alignItems="center" justifyContent="start" gap={1.25}>
        {/* <Chip size="small" label={`${count || 0} ${t('banner')}`} color="default" variant="filled" /> */}
        {status && statusMapper[status]}
      </Stack>
    </Box>
  );
};
