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
      <TChip {...BooleanChipMapper[`${isActive}`]} />
    </Stack>
  </Box>
);
