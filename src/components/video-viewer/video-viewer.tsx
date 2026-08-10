import type { Theme, SxProps } from '@mui/material/styles';

import { X, Play, Download, Video as VideoIcon } from 'lucide-react';
import { type FC, type ReactNode, useState, useCallback } from 'react';

import {
  Box,
  Stack,
  Dialog,
  Tooltip,
  useTheme,
  IconButton,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------------

function getFileName(src: string, fallback?: string) {
  const name = src.split('?')[0].split('/').pop();
  return name || fallback || 'video';
}

// ----------------------------------------------------------------------------

export interface VideoViewerProps {
  src?: string | null;
  /** Used as the dialog title and the download file name fallback. */
  title?: string;
  /** Height of the inline preview frame. */
  height?: number | string;
  objectFit?: 'contain' | 'cover';
  /** Replaces the default "no video" placeholder. */
  placeholder?: ReactNode;
  /** Renders the preview frame only, without opening the full view on click. */
  disablePreview?: boolean;
  /** Notified when the full-view dialog opens and closes. */
  onPreviewOpenChange?: (open: boolean) => void;
  /** Applied to the inline preview frame. */
  sx?: SxProps<Theme>;
}

/**
 * Inline video preview that opens full screen on mobile and in a large dialog on
 * desktop, with native playback controls and download. Mirrors `ImageViewer` so
 * both can sit side by side in the same grid.
 */
export const VideoViewer: FC<VideoViewerProps> = ({
  src,
  title,
  height = 258,
  objectFit = 'contain',
  placeholder,
  disablePreview,
  onPreviewOpenChange,
  sx,
}) => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [open, setOpen] = useState(false);

  const changeOpen = useCallback(
    (next: boolean) => {
      setOpen(next);
      onPreviewOpenChange?.(next);
    },
    [onPreviewOpenChange]
  );

  const handleDownload = useCallback(async () => {
    if (!src) return;

    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = getFileName(src, title);
      anchor.click();

      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(src, '_blank', 'noopener,noreferrer');
    }
  }, [src, title]);

  const renderPlaceholder = () =>
    placeholder ?? (
      <Stack
        direction="column"
        sx={{ rowGap: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}
      >
        <VideoIcon />
        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
          {t('placeholders.no-video')}
        </Typography>
      </Stack>
    );

  const renderFrame = () => (
    <Stack
      direction="column"
      onClick={src && !disablePreview ? () => changeOpen(true) : undefined}
      sx={[
        {
          height,
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderRadius: 1,
          bgcolor: 'background.default',
          ...(src &&
            !disablePreview && {
              cursor: 'pointer',
              '&:hover .video-viewer__overlay': { opacity: 1 },
            }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {src ? (
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <Box
            component="video"
            src={src}
            // Metadata alone is enough to paint the first frame as a poster, and
            // keeps the list of documents from pulling every video in full.
            preload="metadata"
            muted
            playsInline
            sx={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit,
              objectPosition: 'center',
              bgcolor: 'common.black',
            }}
          />
          {!disablePreview && (
            <Stack
              className="video-viewer__overlay"
              sx={{
                position: 'absolute',
                inset: 0,
                opacity: 0.72,
                alignItems: 'center',
                justifyContent: 'center',
                color: 'common.white',
                bgcolor: 'rgba(0, 0, 0, 0.32)',
                transition: theme.transitions.create('opacity'),
              }}
            >
              <Play />
            </Stack>
          )}
        </Box>
      ) : (
        renderPlaceholder()
      )}
    </Stack>
  );

  const renderToolbar = () => (
    <Stack
      direction="row"
      sx={{
        gap: 0.5,
        p: 1,
        position: 'absolute',
        top: 0,
        insetInlineEnd: 0,
        zIndex: 1,
        color: 'common.white',
      }}
    >
      <Tooltip title={t('download')}>
        <IconButton color="inherit" onClick={handleDownload}>
          <Download />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('video-viewer.close')}>
        <IconButton color="inherit" onClick={() => changeOpen(false)}>
          <X />
        </IconButton>
      </Tooltip>
    </Stack>
  );

  return (
    <>
      {renderFrame()}
      <Dialog
        // Unmounting on close stops playback and releases the stream.
        keepMounted={false}
        open={open}
        onClose={() => changeOpen(false)}
        fullScreen={isMobile}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              position: 'relative',
              // The theme defaults the paper to a fixed 480px.
              width: '100%',
              overflow: 'hidden',
              bgcolor: 'common.black',
              backgroundImage: 'none',
              ...(!isMobile && { height: '90vh' }),
            },
          },
          backdrop: {
            sx: {
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
            },
          },
        }}
      >
        {renderToolbar()}
        {title && (
          <Typography
            variant="subtitle1"
            noWrap
            sx={{
              p: 2,
              // Clears the two toolbar buttons overlaying the same row.
              paddingInlineEnd: 14,
              color: 'common.white',
              position: 'absolute',
              top: 0,
              width: 1,
            }}
          >
            {title}
          </Typography>
        )}
        <Stack
          sx={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            p: 2,
            pt: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {src && (
            <Box
              component="video"
              src={src}
              controls
              autoPlay
              controlsList="nodownload"
              playsInline
              sx={{
                maxWidth: '100%',
                maxHeight: '100%',
                display: 'block',
                outline: 'none',
              }}
            />
          )}
        </Stack>
      </Dialog>
    </>
  );
};
