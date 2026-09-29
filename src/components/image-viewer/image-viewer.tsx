import type { Theme, SxProps } from '@mui/material/styles';

import { X, ZoomIn, ZoomOut, RotateCw, Download, Image as ImageIcon } from 'lucide-react';
import { type FC, type ReactNode, useRef, useState, useEffect, useCallback } from 'react';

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

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const SCALE_STEP = 0.5;

function getFileName(src: string, fallback?: string) {
  const name = src.split('?')[0].split('/').pop();
  return name || fallback || 'image';
}

// ----------------------------------------------------------------------------

export interface ImageViewerProps {
  src?: string | null;
  /** Used as the alt text, the dialog title and the download file name fallback. */
  title?: string;
  alt?: string;
  /** Height of the inline preview frame. */
  height?: number | string;
  objectFit?: 'contain' | 'cover';
  /** Replaces the default "no image" placeholder. */
  placeholder?: ReactNode;
  /** Renders the preview frame only, without opening the full view on click. */
  disablePreview?: boolean;
  /** Applied to the inline preview frame. */
  sx?: SxProps<Theme>;
}

/**
 * Inline image preview that opens full screen on mobile and in a large dialog on
 * desktop, with zoom, rotate and download controls.
 */
export const ImageViewer: FC<ImageViewerProps> = ({
  src,
  title,
  alt,
  height = 258,
  objectFit = 'contain',
  placeholder,
  disablePreview,
  sx,
}) => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const scrollRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(MIN_SCALE);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!open) return;
    setScale(MIN_SCALE);
    setRotation(0);
  }, [open]);

  /**
   * Zooming grows the real layout size, so the scroll offsets have to grow with
   * it — otherwise the viewport drifts away from whatever the user was looking at.
   */
  const handleZoom = useCallback(
    (step: number) => {
      const nextScale = Math.min(Math.max(scale + step, MIN_SCALE), MAX_SCALE);
      if (nextScale === scale) return;

      setScale(nextScale);

      const element = scrollRef.current;
      if (!element) return;

      // RTL scroll containers report scrollLeft as a negative offset.
      const direction = getComputedStyle(element).direction === 'rtl' ? -1 : 1;
      const ratio = nextScale / scale;
      const centerX = direction * element.scrollLeft + element.clientWidth / 2;
      const centerY = element.scrollTop + element.clientHeight / 2;

      requestAnimationFrame(() => {
        element.scrollLeft = direction * (centerX * ratio - element.clientWidth / 2);
        element.scrollTop = centerY * ratio - element.clientHeight / 2;
      });
    },
    [scale]
  );

  const handleZoomIn = useCallback(() => handleZoom(SCALE_STEP), [handleZoom]);

  const handleZoomOut = useCallback(() => handleZoom(-SCALE_STEP), [handleZoom]);

  const handleRotate = useCallback(() => setRotation((prev) => (prev + 90) % 360), []);

  const isRotated = rotation % 180 !== 0;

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

      // Revoking synchronously can cancel the download before the browser has
      // started reading the blob, so let the click settle first.
      setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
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
        <ImageIcon />
        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
          {t('placeholders.no-image')}
        </Typography>
      </Stack>
    );

  const renderFrame = () => (
    <Stack
      direction="column"
      onClick={src && !disablePreview ? () => setOpen(true) : undefined}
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
              cursor: 'zoom-in',
              '&:hover .image-viewer__overlay': { opacity: 1 },
            }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {src ? (
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <Box
            component="img"
            src={src}
            alt={alt ?? title ?? ''}
            sx={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit,
              objectPosition: 'center',
            }}
          />
          {!disablePreview && (
            <Stack
              className="image-viewer__overlay"
              sx={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                alignItems: 'center',
                justifyContent: 'center',
                color: 'common.white',
                bgcolor: 'rgba(0, 0, 0, 0.32)',
                transition: theme.transitions.create('opacity'),
              }}
            >
              <ZoomIn />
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
      <Tooltip title={t('image-viewer.zoom-out')}>
        <span>
          <IconButton color="inherit" onClick={handleZoomOut} disabled={scale <= MIN_SCALE}>
            <ZoomOut />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t('image-viewer.zoom-in')}>
        <span>
          <IconButton color="inherit" onClick={handleZoomIn} disabled={scale >= MAX_SCALE}>
            <ZoomIn />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t('image-viewer.rotate')}>
        <IconButton color="inherit" onClick={handleRotate}>
          <RotateCw />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('download')}>
        <IconButton color="inherit" onClick={handleDownload}>
          <Download />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('image-viewer.close')}>
        <IconButton color="inherit" onClick={() => setOpen(false)}>
          <X />
        </IconButton>
      </Tooltip>
    </Stack>
  );

  return (
    <>
      {renderFrame()}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullScreen={isMobile}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              position: 'relative',
              // The theme defaults the paper to a fixed 480px, and MUI lets it
              // scroll itself — both fight the zoomable scroll area below.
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
              // Clears the five toolbar buttons overlaying the same row.
              paddingInlineEnd: 30,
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
          ref={scrollRef}
          sx={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            overflow: 'auto',
            // Lets the image size itself against the visible area rather than
            // against its own (zoomed) parent.
            containerType: 'size',
          }}
        >
          {src && (
            <Box
              sx={{
                position: 'relative',
                flexShrink: 0,
                // `margin: auto` centers the image while it fits and collapses to 0
                // once it overflows, so every edge stays reachable by scrolling —
                // `justify-content: center` would put the top/start edge out of reach.
                margin: 'auto',
                width: `calc(${scale} * 100cqw)`,
                height: `calc(${scale} * 100cqh)`,
              }}
            >
              <Box
                component="img"
                src={src}
                alt={alt ?? title ?? ''}
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  display: 'block',
                  objectFit: 'contain',
                  // Quarter turns swap the axes, so the rotated image still fits the
                  // frame exactly at 1x instead of spilling out of it.
                  width: `calc(${scale} * ${isRotated ? '100cqh' : '100cqw'})`,
                  height: `calc(${scale} * ${isRotated ? '100cqw' : '100cqh'})`,
                  transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                  transition: theme.transitions.create('transform'),
                }}
              />
            </Box>
          )}
        </Stack>
      </Dialog>
    </>
  );
};
