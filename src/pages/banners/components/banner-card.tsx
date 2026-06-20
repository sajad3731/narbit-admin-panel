import type { FC, MouseEventHandler } from 'react';

import { Box, Stack, Typography } from '@mui/material';

import { TChip } from 'src/components/translated-chip';
import { BooleanChipMapper } from 'src/constants/chips';

interface BannerCardProps {
  // count?: string | number | null;
  label?: string | null;
  isActive: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export const BannerCard: FC<BannerCardProps> = ({ label, isActive, onClick }) => (
  <Box
    onClick={onClick}
    sx={{
      p: 3,
      bgcolor: 'background.neutral',
      height: 110,
      borderRadius: 2,
      cursor: 'pointer',
    }}
  >
    <Typography
      color="textPrimary"
      variant="h5"
      sx={{
        mb: 1.25,
        maxWidth: '100%',
        textOverflow: 'ellipsis',
      }}
      noWrap
    >
      {label}
    </Typography>
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'start',
        gap: 1.25,
      }}
    >
      <TChip {...BooleanChipMapper[`${isActive}`]} />
    </Stack>
  </Box>
);
