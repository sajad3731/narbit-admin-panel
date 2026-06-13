import type { SxProps, Theme } from '@mui/material/styles';
import type { FC, MouseEventHandler } from 'react';

import { Stack, Typography, useTheme } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

interface ImagePlaceholderProps {
  fileUrl?: string | null;
  onClick?: MouseEventHandler<HTMLDivElement>;
  sx?: SxProps<Theme>;
}

export const ImagePlaceholder: FC<ImagePlaceholderProps> = ({ fileUrl, onClick, sx }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Stack
      onClick={onClick}
      direction="column"
      sx={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        height: 127,
        maxWidth: 471,
        borderRadius: 1.5,
        bgcolor: 'action.hover',
        overflow: 'hidden',
        cursor: 'pointer',
        border: fileUrl ? undefined : '1px dashed',
        borderColor: 'action.hover',
        ...sx,
      }}
    >
      {fileUrl ? (
        <img
          src={fileUrl}
          style={{
            width: 'auto',
            height: '100%',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        />
      ) : (
        <>
          <Iconify icon="eva:cloud-upload-fill" width={33} color={theme.palette.action.active} />
          <Typography variant="body2">{t('upload-file')}</Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'action.disabled',
            }}
          >
            {t('upload-image-format')}
          </Typography>
        </>
      )}
    </Stack>
  );
};
