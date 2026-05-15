import type { FC, MouseEventHandler } from 'react';
import type { ColorType, DeviceType } from 'src/api/generated/api';

import { SquarePen } from 'lucide-react';

import { Box, Chip, Stack, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { UploadBoxPlaceholder } from './upload-box-placeholder';

interface BannerImageBoxProps {
  color: ColorType;
  device: DeviceType;
  alt?: string | null;
  filePath?: string | null;
  fileUrl?: string | null;
  onClick?: MouseEventHandler<HTMLDivElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
}

export const BannerImageBox: FC<BannerImageBoxProps> = ({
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
      p={3}
      sx={{
        borderRadius: 2,
        p: 2,
      }}
      bgcolor="background.neutral"
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
        <Stack direction="row" alignItems="center" gap={1}>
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
        <Stack direction="row" alignItems="center">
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
      <UploadBoxPlaceholder
        fileUrl={fileUrl}
        onClick={onClick}
        sx={{
          my: 1,
          cursor: onClick ? 'pointer' : 'default',
        }}
      />
      <Stack direction="row" justifyContent="end">
        <Typography variant="caption">{filePath ? filePath : 'Upload'}</Typography>
      </Stack>
      {/* <Typography color="textPrimary" variant="h5" mb={1.25}>
        {label}
      </Typography>
      <Stack direction="row" alignItems="center" justifyContent="start" gap={1.25}>
        <Chip size="small" label={`${count || 0} ${t('banner')}`} color="black" variant="filled" />
        {status && statusMapper[status]}
      </Stack> */}
    </Box>
  );
};
