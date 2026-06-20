import type { FC, MouseEventHandler } from 'react';
import type { ColorType, DeviceType } from 'src/api/generated/api';

import { SquarePen } from 'lucide-react';

import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { ImagePlaceholder } from './image-placeholder';

interface ImageBoxProps {
  color: ColorType;
  device: DeviceType;
  alt?: string | null;
  filePath?: string | null;
  fileUrl?: string | null;
  onClick?: MouseEventHandler<HTMLDivElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
}

export const ImageBox: FC<ImageBoxProps> = ({
  color,
  device,
  alt,
  filePath,
  fileUrl,
  onClick,
  onEdit,
}) => {
  const { t } = useTranslate();

  return (
    <Box
      sx={{
        bgcolor: 'background.neutral',
        borderRadius: 2,
        p: 2,
        maxWidth: 471,
        mx: 'auto',
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Chip
            size="small"
            color={color === 'DARK' ? 'black' : 'white'}
            variant="filled"
            label={t(`banner-device.${device}`)}
          />
          <Chip
            size="small"
            color={color === 'DARK' ? 'black' : 'white'}
            variant="filled"
            label={t(`banner-color.${color}`)}
          />
        </Stack>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
          }}
        >
          {onEdit && (
            <IconButton size="small" onClick={onEdit}>
              <SquarePen size={16} />
            </IconButton>
          )}
          <Typography variant="caption" sx={{ direction: 'rtl' }}>
            alt: {alt ? alt : ''}
          </Typography>
        </Stack>
      </Stack>
      <ImagePlaceholder
        fileUrl={fileUrl}
        onClick={onClick}
        sx={{
          my: 1,
          cursor: onClick ? 'pointer' : 'default',
        }}
      />
      <Stack
        direction="row"
        sx={{
          justifyContent: 'end',
        }}
      >
        <Typography
          variant="caption"
          noWrap
          sx={{
            textOverflow: 'ellipsis',
            maxWidth: { xs: 100, sm: 200, md: 300 },
          }}
        >
          {filePath ? filePath : 'Upload'}
        </Typography>
      </Stack>
    </Box>
  );
};
