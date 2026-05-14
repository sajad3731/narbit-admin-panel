import type { FC, MouseEventHandler } from 'react';
import type { Theme, SxProps } from '@mui/material/styles';

import { Stack, useTheme, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

interface UploadBoxPlaceholderProps {
  onClick?: MouseEventHandler<HTMLDivElement>;
  sx?: SxProps<Theme>;
}

export const UploadBoxPlaceholder: FC<UploadBoxPlaceholderProps> = ({ onClick, sx }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Stack
      onClick={onClick}
      direction="column"
      alignItems="center"
      justifyContent="center"
      gap={0.5}
      height={127}
      borderRadius={1.5}
      sx={{
        // bgcolor: ({ palette }) => palette.action.disabledBackground,
        cursor: 'pointer',
        border: '1px dashed',
        borderColor: 'action.hover',
        ...sx,
      }}
      bgcolor="action.hover"
    >
      <Iconify icon="eva:cloud-upload-fill" width={33} color={theme.palette.action.active} />
      <Typography variant="body2">{t('upload-file')}</Typography>
      <Typography variant="body2" color="action.disabled">
        {t('upload-image-format')}
      </Typography>
    </Stack>
  );
};
