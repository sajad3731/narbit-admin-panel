import type { FC } from 'react';
import type { ClientScheme } from './client-tokens';
import type { ClientAnnouncementContent } from './client-announcement';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Sun, Moon, Monitor, Tablet, Smartphone } from 'lucide-react';

import {
  Box,
  Stack,
  Alert,
  Divider,
  Toolbar,
  useTheme,
  Typography,
  ToggleButton,
  useMediaQuery,
  ToggleButtonGroup,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { CONFIG } from '@/global-config';

import { Dialog } from '@/components/dialog';

import { ClientScreen } from './client-screen';
import { useAdminScheme, usePreviewLabels } from './use-preview-content';

// ----------------------------------------------------------------------

export const PREVIEW_DEVICES = {
  desktop: { width: 1440, height: 900, icon: Monitor },
  tablet: { width: 768, height: 1024, icon: Tablet },
  mobile: { width: 390, height: 844, icon: Smartphone },
} as const;

export type PreviewDevice = keyof typeof PREVIEW_DEVICES;
type Zoom = 'fit' | 'actual';

/** Browser bar above desktop / tablet frames; bezel around the phone. */
const BROWSER_BAR = 40;
const BEZEL = 10;
const CANVAS_PAD = 48;

type Props = {
  open: boolean;
  onClose: () => void;
  content: ClientAnnouncementContent;
  /** A page to show in the fake address bar, e.g. the first route. */
  path?: string;
  initialDevice?: PreviewDevice;
};

/** Full-screen preview of the announcement on a user-panel page, per device. */
export const AnnouncementPreviewDialog: FC<Props> = ({
  open,
  onClose,
  content,
  path = '/',
  initialDevice = 'desktop',
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const labels = usePreviewLabels();
  const smallAdmin = useMediaQuery(theme.breakpoints.down('md'));

  const [device, setDevice] = useState<PreviewDevice>(initialDevice);
  const adminScheme = useAdminScheme();
  const [scheme, setScheme] = useState<ClientScheme>(adminScheme);
  const [zoom, setZoom] = useState<Zoom>('fit');
  const [canvas, setCanvas] = useState({ w: 0, h: 0 });
  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) setDevice(smallAdmin ? 'mobile' : initialDevice);
  }, [open, initialDevice, smallAdmin]);

  // Each opening starts in the admin's own mode; the toggle then overrides it.
  useEffect(() => {
    if (open) setScheme(adminScheme);
  }, [open, adminScheme]);

  // Measure the canvas once it mounts (the dialog renders lazily).
  useEffect(() => {
    if (!open) return undefined;
    let observer: ResizeObserver | undefined;
    const frame = requestAnimationFrame(() => {
      const el = canvasRef.current;
      if (!el) return;
      observer = new ResizeObserver(([entry]) =>
        setCanvas({ w: entry.contentRect.width, h: entry.contentRect.height })
      );
      observer.observe(el);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [open]);

  const spec = PREVIEW_DEVICES[device];
  const isPhone = device === 'mobile';
  const outerW = spec.width + (isPhone ? BEZEL * 2 : 2);
  const outerH = spec.height + (isPhone ? BEZEL * 2 : BROWSER_BAR + 2);

  const scale =
    zoom === 'actual' || !canvas.w
      ? 1
      : Math.min(1, (canvas.w - CANVAS_PAD) / outerW, (canvas.h - CANVAS_PAD) / outerH);

  const host = useMemo(() => {
    try {
      return new URL(CONFIG.userPanelOrigin).host;
    } catch {
      return 'panel';
    }
  }, []);

  const placementNote =
    content.type === 'ALERT'
      ? t('announcement.full-preview.alert-note')
      : device === 'mobile'
        ? t('announcement.full-preview.drawer-note')
        : t('announcement.full-preview.dialog-note');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      aria-labelledby="announcement-preview-title"
      slotProps={{ paper: { sx: { bgcolor: 'background.neutral' } } }}
    >
      <Toolbar
        sx={{
          gap: 2,
          flexWrap: 'wrap',
          py: 1.5,
          pr: { xs: 7, md: 8 },
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack sx={{ minWidth: 0, flex: { xs: '1 1 100%', md: '0 1 auto' } }}>
          <Typography id="announcement-preview-title" variant="h6" component="h2">
            {t('announcement.full-preview.title')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('announcement.full-preview.subtitle')}
          </Typography>
        </Stack>

        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />

        <ToggleButtonGroup
          size="small"
          exclusive
          value={device}
          onChange={(_, next: PreviewDevice | null) => next && setDevice(next)}
          aria-label={t('announcement.picker.device')}
        >
          {(Object.keys(PREVIEW_DEVICES) as PreviewDevice[]).map((key) => {
            const Icon = PREVIEW_DEVICES[key].icon;
            return (
              <ToggleButton key={key} value={key} sx={{ gap: 0.75, px: 1.5 }}>
                <Icon size={16} aria-hidden />
                <span>{t(`announcement.full-preview.${key}`)}</span>
                <Box
                  component="span"
                  className="ss02"
                  sx={{ color: 'text.disabled', display: { xs: 'none', lg: 'inline' } }}
                >
                  {PREVIEW_DEVICES[key].width}
                </Box>
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>

        <ToggleButtonGroup
          size="small"
          exclusive
          value={scheme}
          onChange={(_, next: ClientScheme | null) => next && setScheme(next)}
          aria-label={t('announcement.full-preview.scheme')}
        >
          <ToggleButton value="light" aria-label={t('announcement.full-preview.light')}>
            <Sun size={16} />
          </ToggleButton>
          <ToggleButton value="dark" aria-label={t('announcement.full-preview.dark')}>
            <Moon size={16} />
          </ToggleButton>
        </ToggleButtonGroup>

        <ToggleButtonGroup
          size="small"
          exclusive
          value={zoom}
          onChange={(_, next: Zoom | null) => next && setZoom(next)}
          aria-label={t('announcement.full-preview.zoom')}
        >
          <ToggleButton value="fit">{t('announcement.full-preview.fit')}</ToggleButton>
          <ToggleButton value="actual" className="ss02">
            100%
          </ToggleButton>
        </ToggleButtonGroup>
      </Toolbar>

      <Alert severity="info" variant="standard" sx={{ borderRadius: 0, py: 0.25 }}>
        {placementNote}
      </Alert>

      <Box
        ref={canvasRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: zoom === 'actual' ? 'auto' : 'hidden',
          overscrollBehavior: 'contain',
          display: 'flex',
          // `safe` keeps the frame's start reachable when 100% is wider than the canvas.
          justifyContent: 'safe center',
          alignItems: zoom === 'actual' ? 'flex-start' : 'center',
          p: `${CANVAS_PAD / 2}px`,
        }}
      >
        {/* LTR box so the scaled frame anchors the same way in both directions. */}
        <Box dir="ltr" sx={{ width: outerW * scale, height: outerH * scale, flexShrink: 0 }}>
          <Box
            sx={{
              width: outerW,
              height: outerH,
              transform: `scale(${scale})`,
              transformOrigin: '0 0',
              transition: (th) =>
                th.transitions.create('transform', { duration: th.transitions.duration.shorter }),
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              ...(isPhone
                ? {
                    p: `${BEZEL}px`,
                    borderRadius: '52px',
                    bgcolor: '#111',
                    boxShadow: (th) => th.customShadows?.z24 ?? 24,
                    '& > div': { borderRadius: '42px' },
                  }
                : {
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: (th) => th.customShadows?.z24 ?? 24,
                  }),
            }}
          >
            {!isPhone && (
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ height: BROWSER_BAR, px: 2, alignItems: 'center' }}
                aria-hidden
              >
                <Stack direction="row" spacing={0.75}>
                  {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
                    <Box key={c} sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: c }} />
                  ))}
                </Stack>
                <Box
                  sx={{
                    flex: 1,
                    maxWidth: 560,
                    mx: 'auto',
                    px: 1.5,
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: 1,
                    bgcolor: 'background.neutral',
                    typography: 'caption',
                    color: 'text.secondary',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {host}
                  {path}
                </Box>
              </Stack>
            )}
            {!isPhone && <Divider />}
            <ClientScreen
              content={content}
              scheme={scheme}
              width={spec.width}
              height={spec.height}
              labels={labels}
            />
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};
