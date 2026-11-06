import type { FC } from 'react';
import type { AnnouncementPreviewItem } from '../../preview-item';

import { Monitor, RotateCw, Crosshair, Smartphone, CircleCheck } from 'lucide-react';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import {
  Box,
  Chip,
  Alert,
  Stack,
  Button,
  Dialog,
  Tooltip,
  TextField,
  IconButton,
  MenuItem,
  Typography,
  ToggleButton,
  LinearProgress,
  ToggleButtonGroup,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { CONFIG } from '@/global-config';
import {
  buildPreviewUrl,
  normalizeOrigin,
  postPreviewInit,
  isValidAnchorKey,
  createPreviewMessageHandler,
} from '@/domains/announcements/utils/preview-bridge';
import {
  isConcretePath,
  needsSamplePath,
  matchesRoutePattern,
} from '@/domains/announcements/utils/route-pattern';

import { catalogLabel } from '../../constants';
import { AnchorKeyInput } from './anchor-key-input';

// ----------------------------------------------------------------------

const DEVICE_WIDTH = { desktop: 1280, mobile: 390 } as const;
type Device = keyof typeof DEVICE_WIDTH;

/** Without a READY by then, say what usually blocks it. */
const READY_HINT_AFTER_MS = 15_000;
/**
 * The user panel speaks only after it hears from us: it answers each INIT with
 * READY. Its listener mounts some time after the frame's `load`, so INIT is
 * repeated until READY comes back (or the hint shows).
 */
const INIT_RETRY_MS = 1_000;
const CANVAS_PAD = 32;

type Status = 'idle' | 'loading' | 'ready' | 'error';

export type PickTarget = {
  /** Route pattern, or null for the default / "All routes" position. */
  pattern: string | null;
  samplePath: string;
  anchorKey: string;
  placement: string;
};

type Props = {
  open: boolean;
  target: PickTarget | null;
  placements: string[];
  /** Read at send time so the frame always gets the current draft. */
  getPreviewItem: () => AnnouncementPreviewItem;
  onSamplePathChange: (path: string) => void;
  onPick: (anchorKey: string, placement: string) => void;
  onClose: () => void;
};

export const PositionPickerDialog: FC<Props> = ({
  open,
  target,
  placements,
  getPreviewItem,
  onSamplePathChange,
  onPick,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const origin = useMemo(() => normalizeOrigin(CONFIG.userPanelOrigin), []);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [device, setDevice] = useState<Device>('desktop');
  const [status, setStatus] = useState<Status>('idle');
  const [errorReason, setErrorReason] = useState('');
  const [slowHint, setSlowHint] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [scale, setScale] = useState(1);
  const [picked, setPicked] = useState<{ anchorKey: string; placement: string } | null>(null);
  // Manual entry; a drop in the frame fills it too.
  const [manualAnchor, setManualAnchor] = useState('');
  const [manualPlacement, setManualPlacement] = useState('');

  // The page the frame opens: a sample for `:param` / `*` patterns, the pattern
  // itself otherwise. Nothing loads until it is a concrete matching path.
  const [pathInput, setPathInput] = useState('');
  const [openedPath, setOpenedPath] = useState<string | null>(null);

  const pathError = (() => {
    if (!target || !pathInput) return null;
    if (!isConcretePath(pathInput)) return t('announcement.picker.path-invalid');
    if (target.pattern && !matchesRoutePattern(target.pattern, pathInput)) {
      return t('announcement.picker.path-mismatch', { pattern: target.pattern });
    }
    return null;
  })();

  useEffect(() => {
    if (!open || !target) return;
    const initial =
      target.samplePath ||
      (target.pattern && !needsSamplePath(target.pattern) ? target.pattern : '') ||
      (target.pattern ? '' : '/');
    setPathInput(initial);
    setPicked(
      target.anchorKey ? { anchorKey: target.anchorKey, placement: target.placement } : null
    );
    setStatus('idle');
    setErrorReason('');
    const valid =
      initial &&
      isConcretePath(initial) &&
      (!target.pattern || matchesRoutePattern(target.pattern, initial));
    setOpenedPath(valid ? initial : null);
  }, [open, target]);

  const openPath = () => {
    if (!pathInput || pathError) return;
    onSamplePathChange(pathInput);
    setOpenedPath(pathInput);
    setReloadKey((k) => k + 1);
  };

  const src = useMemo(() => {
    if (!origin || !openedPath) return null;
    try {
      return buildPreviewUrl(origin, openedPath);
    } catch {
      return null;
    }
  }, [origin, openedPath]);

  const sendInit = useCallback(() => {
    const frame = iframeRef.current?.contentWindow;
    if (frame && origin) postPreviewInit(frame, origin, getPreviewItem());
  }, [getPreviewItem, origin]);

  // ---- INIT handshake: restarted on every frame load (first load, reload,
  // sign-in redirect inside the frame), stopped by READY.
  const initTimerRef = useRef<number | undefined>(undefined);
  const stopInitRetry = useCallback(() => {
    window.clearInterval(initTimerRef.current);
    initTimerRef.current = undefined;
  }, []);

  const onFrameLoad = () => {
    stopInitRetry();
    sendInit();
    let left = Math.ceil(READY_HINT_AFTER_MS / INIT_RETRY_MS);
    initTimerRef.current = window.setInterval(() => {
      left -= 1;
      if (left <= 0) stopInitRetry();
      else sendInit();
    }, INIT_RETRY_MS);
  };

  useEffect(() => stopInitRetry, [stopInitRetry, open, src, reloadKey]);

  // ---- postMessage: origin- and source-checked on every message.
  useEffect(() => {
    if (!open || !origin) return undefined;

    const handler = createPreviewMessageHandler({
      expectedOrigin: origin,
      getSourceWindow: () => iframeRef.current?.contentWindow,
      allowedPlacements: placements,
      onReady: () => {
        // READY is the frame's answer to an INIT; answering it with another
        // INIT would ping-pong forever.
        stopInitRetry();
        setStatus('ready');
        setSlowHint(false);
      },
      onDrop: (anchorKey, placement) => {
        setPicked({ anchorKey, placement });
        setManualAnchor(anchorKey);
        setManualPlacement(placement);
        onPick(anchorKey, placement);
        // Re-send so the frame shows the alert where it now lives.
        requestAnimationFrame(sendInit);
      },
      onError: (reason) => {
        setStatus('error');
        setErrorReason(reason);
      },
    });

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [open, origin, placements, onPick, sendInit, stopInitRetry]);

  // ---- loading state + "still waiting" hint
  useEffect(() => {
    if (!src) return undefined;
    setStatus('loading');
    setSlowHint(false);
    const timer = setTimeout(() => setSlowHint(true), READY_HINT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [src, reloadKey]);

  // ---- fit the frame into the canvas: width by scaling, height by filling
  const [canvas, setCanvas] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!open) return undefined;
    let observer: ResizeObserver | undefined;
    const frame = requestAnimationFrame(() => {
      const el = viewportRef.current;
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

  useEffect(() => {
    if (canvas.w) setScale(Math.min(1, (canvas.w - CANVAS_PAD) / DEVICE_WIDTH[device]));
  }, [canvas.w, device]);

  // The frame's CSS height, so that once scaled it fills the canvas.
  const frameHeight = Math.max(480, (canvas.h - CANVAS_PAD) / scale);

  // ---- manual entry, for when the user panel cannot be dragged in
  useEffect(() => {
    if (!open || !target) return;
    setManualAnchor(target.anchorKey);
    setManualPlacement(target.placement || placements[0] || '');
  }, [open, target, placements]);

  const manualError =
    manualAnchor && !isValidAnchorKey(manualAnchor)
      ? t('announcement.picker.anchor-invalid')
      : null;

  const applyManual = (anchorKey = manualAnchor) => {
    if (!anchorKey || !isValidAnchorKey(anchorKey) || !manualPlacement) return;
    setPicked({ anchorKey, placement: manualPlacement });
    onPick(anchorKey, manualPlacement);
    if (status === 'ready') requestAnimationFrame(sendInit);
  };

  const connection: { severity: 'info' | 'success' | 'warning' | 'error'; text: string } | null =
    !origin
      ? { severity: 'error', text: t('announcement.picker.no-origin') }
      : status === 'error'
        ? {
            severity: 'error',
            text: `${t('announcement.picker.frame-error')}${errorReason ? ` — ${errorReason}` : ''}`,
          }
        : !src
          ? { severity: 'info', text: t('announcement.picker.need-path') }
          : status === 'ready'
            ? { severity: 'success', text: t('announcement.picker.connected') }
            : slowHint
              ? {
                  severity: 'warning',
                  text: t('announcement.picker.slow', { admin: window.location.origin }),
                }
              : { severity: 'info', text: t('announcement.picker.sign-in') };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      aria-labelledby="position-picker-title"
      // The theme gives every dialog a 480px paper; this one takes the screen.
      slotProps={{ paper: { sx: { width: 1, bgcolor: 'background.neutral' } } }}
    >
      <Stack
        direction="row"
        spacing={2}
        sx={{
          px: { xs: 2, md: 3 },
          py: 2,
          alignItems: 'center',
          flexWrap: 'wrap',
          rowGap: 1.5,
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack sx={{ minWidth: 0, flex: { xs: '1 1 100%', md: '0 0 auto' } }}>
          <Typography id="position-picker-title" variant="h6" component="h2">
            {t('announcement.picker.title')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }} dir="auto">
            {target?.pattern
              ? t('announcement.picker.pattern', { pattern: target.pattern })
              : t('announcement.picker.any-page')}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          sx={{ flex: 1, minWidth: 280, maxWidth: 560, alignItems: 'flex-start' }}
        >
          <TextField
            size="small"
            fullWidth
            dir="ltr"
            label={t('announcement.picker.page')}
            placeholder={target?.pattern ?? '/'}
            value={pathInput}
            onChange={(event) => setPathInput(event.target.value.trim())}
            onKeyDown={(event) => event.key === 'Enter' && openPath()}
            error={!!pathError}
            helperText={pathError ?? undefined}
          />
          <Button
            variant="outlined"
            onClick={openPath}
            disabled={!pathInput || !!pathError}
            sx={{ flexShrink: 0, height: 40 }}
          >
            {t('announcement.picker.open')}
          </Button>
        </Stack>

        <Box sx={{ flex: { md: 1 } }} />

        <ToggleButtonGroup
          size="small"
          exclusive
          value={device}
          onChange={(_, next: Device | null) => next && setDevice(next)}
          aria-label={t('announcement.picker.device')}
        >
          <ToggleButton value="desktop" sx={{ gap: 0.75, px: 1.5 }}>
            <Monitor size={16} aria-hidden />
            {t('announcement.picker.desktop')}
          </ToggleButton>
          <ToggleButton value="mobile" sx={{ gap: 0.75, px: 1.5 }}>
            <Smartphone size={16} aria-hidden />
            {t('announcement.picker.mobile')}
          </ToggleButton>
        </ToggleButtonGroup>

        <Tooltip title={t('announcement.picker.reload')}>
          <span>
            <IconButton
              aria-label={t('announcement.picker.reload')}
              disabled={!src}
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <RotateCw size={18} />
            </IconButton>
          </span>
        </Tooltip>

        <Button variant="contained" onClick={onClose}>
          {t('announcement.picker.done')}
        </Button>
      </Stack>

      <Box sx={{ height: 4, flexShrink: 0 }}>{status === 'loading' && <LinearProgress />}</Box>

      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ flex: 1, minHeight: 0 }}>
        <Box
          ref={viewportRef}
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: { xs: 480, md: 0 },
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            p: `${CANVAS_PAD / 2}px`,
          }}
        >
          {src ? (
            // LTR box so the scaled frame anchors to the same corner in both
            // directions; the user panel sets its own direction inside.
            <Box
              dir="ltr"
              sx={{
                width: DEVICE_WIDTH[device] * scale,
                height: frameHeight * scale,
                flexShrink: 0,
              }}
            >
              <Box
                component="iframe"
                key={`${src}-${reloadKey}`}
                ref={iframeRef}
                src={src}
                onLoad={onFrameLoad}
                title={t('announcement.picker.frame-title')}
                // No allow-top-navigation: the framed page can never move the admin panel.
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="strict-origin-when-cross-origin"
                sx={{
                  display: 'block',
                  width: DEVICE_WIDTH[device],
                  height: frameHeight,
                  border: 0,
                  borderRadius: device === 'mobile' ? '32px' : '12px',
                  bgcolor: 'common.white',
                  boxShadow: (theme) => theme.customShadows?.z24 ?? 24,
                  // Physical origin on purpose: the RTL style plugin flips `left`.
                  transform: `scale(${scale})`,
                  transformOrigin: '0 0',
                }}
              />
            </Box>
          ) : (
            <Stack
              sx={{ alignSelf: 'center', alignItems: 'center', gap: 1, color: 'text.secondary' }}
            >
              <Crosshair size={40} aria-hidden />
              <Typography variant="body2">{t('announcement.picker.need-path')}</Typography>
            </Stack>
          )}
        </Box>

        <Stack
          component="aside"
          spacing={2.5}
          sx={{
            width: { md: 360 },
            flexShrink: 0,
            p: 2.5,
            overflowY: 'auto',
            bgcolor: 'background.paper',
            borderInlineStart: { md: 1 },
            borderTop: { xs: 1, md: 0 },
            borderColor: 'divider',
          }}
        >
          {connection && (
            <Alert severity={connection.severity} sx={{ '& .MuiAlert-message': { minWidth: 0 } }}>
              <Box component="span" dir="auto">
                {connection.text}
              </Box>
            </Alert>
          )}

          <Box>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {t('announcement.picker.current')}
            </Typography>
            {picked ? (
              <Stack
                direction="row"
                spacing={1}
                sx={{ mt: 1, alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}
              >
                <CircleCheck size={18} color="var(--palette-success-main)" aria-hidden />
                <Chip size="small" dir="ltr" label={picked.anchorKey} />
                <Chip size="small" label={catalogLabel(t, 'placement', picked.placement)} />
              </Stack>
            ) : (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {t('announcement.picker.top-of-page')}
              </Typography>
            )}
          </Box>

          <Box>
            <Typography variant="subtitle2">{t('announcement.picker.how-title')}</Typography>
            <Box
              component="ol"
              sx={{
                m: 0,
                mt: 1,
                paddingInlineStart: 2.5,
                display: 'grid',
                gap: 0.75,
                typography: 'body2',
                color: 'text.secondary',
              }}
            >
              <li>{t('announcement.picker.how-1')}</li>
              <li>{t('announcement.picker.how-2')}</li>
              <li>{t('announcement.picker.how-3')}</li>
            </Box>
          </Box>

          <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
            <Typography variant="subtitle2">{t('announcement.picker.manual-title')}</Typography>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mb: 2 }}>
              {t('announcement.picker.manual-help')}
            </Typography>
            <Stack spacing={2}>
              <AnchorKeyInput
                size="small"
                label={t('announcement.fields.anchor')}
                value={manualAnchor}
                onChange={setManualAnchor}
                // Picking a known key from the list applies it at once.
                onSelect={applyManual}
                error={!!manualError}
                helperText={manualError ?? undefined}
              />
              <TextField
                select
                size="small"
                label={t('announcement.fields.placement')}
                value={manualPlacement}
                onChange={(event) => setManualPlacement(event.target.value)}
              >
                {placements.map((placement) => (
                  <MenuItem key={placement} value={placement}>
                    {catalogLabel(t, 'placement', placement)}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="soft"
                onClick={() => applyManual()}
                disabled={!manualAnchor || !!manualError || !manualPlacement}
              >
                {t('announcement.picker.apply')}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Stack>
    </Dialog>
  );
};
