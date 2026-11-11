import type { BoxProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { FC, ReactNode } from 'react';

import { m, steps, animate, useTransform, useMotionValue, useReducedMotion } from 'framer-motion';
import { varAlpha } from 'minimal-shared/utils';
import { useRef, useState, useEffect, useContext, createContext } from 'react';

import { Box, useTheme, Typography } from '@mui/material';

// ----------------------------------------------------------------------
// Building blocks for the guide pictures. Every picture is a short storyboard:
// a list of beats (ms each) that loops, drawn with the panel's own theme tokens
// so it reads as the real screen in light and dark.

export type Hue = 'primary' | 'info' | 'success' | 'warning' | 'error';

export const SPRING = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const;
export const SOFT = { type: 'spring', stiffness: 200, damping: 26 } as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Design size of a picture; the stage scales it to whatever room it has. */
export const CANVAS = { width: 380, height: 300 };

export const tint = (theme: Theme, hue: Hue, alpha: number) =>
  varAlpha(theme.vars.palette[hue].mainChannel, alpha);

/** The neutral grey every track, divider and placeholder is drawn in. */
export const mist = (theme: Theme, alpha = 0.16) =>
  varAlpha(theme.vars.palette.grey['500Channel'], alpha);

export const hairline = (theme: Theme, alpha = 0.16) => `1px solid ${mist(theme, alpha)}`;

/** +1 in LTR, -1 in RTL: framer writes transforms inline, past the RTL plugin. */
export const useDirSign = () => (useTheme().direction === 'rtl' ? -1 : 1);

// ----------------------------------------------------------------------

/** True while the viewer has paused the pictures. */
export const PlaybackContext = createContext(false);

type SceneProps = {
  /** Length of each beat in ms. Must be a stable (module-level) array. */
  beats: readonly number[];
  /** Beat shown when motion is reduced: the one that explains the most. */
  rest?: number;
  children: (beat: number) => ReactNode;
};

/** Steps through the beats and starts over, fading across the restart. */
export const Scene: FC<SceneProps> = ({ beats, rest = beats.length - 1, children }) => {
  const reduced = useReducedMotion();
  const paused = useContext(PlaybackContext);
  const [{ beat, cycle }, setState] = useState({ beat: 0, cycle: 0 });

  useEffect(() => {
    if (reduced || paused) return undefined;
    const id = window.setTimeout(
      () =>
        setState((s) =>
          s.beat + 1 < beats.length
            ? { beat: s.beat + 1, cycle: s.cycle }
            : { beat: 0, cycle: s.cycle + 1 }
        ),
      beats[beat]
    );
    return () => window.clearTimeout(id);
  }, [beat, cycle, beats, paused, reduced]);

  return (
    <Box
      key={cycle}
      component={m.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      sx={{
        width: CANVAS.width,
        height: CANVAS.height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
      }}
    >
      {children(reduced ? rest : beat)}
    </Box>
  );
};

/** Scales the fixed-size picture to fit the stage, centred. */
export const Fit: FC<{ children: ReactNode }> = ({ children }) => {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () =>
      setScale(
        Math.min(1.12, node.clientWidth / CANVAS.width, node.clientHeight / CANVAS.height) || 1
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      dir="ltr"
      sx={{ position: 'relative', flex: 1, alignSelf: 'stretch', minWidth: 0, minHeight: 0 }}
    >
      <div
        dir={theme.direction}
        // Inline, not sx: the RTL plugin would mirror `left` and the translate.
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: CANVAS.width,
          height: CANVAS.height,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {children}
      </div>
    </Box>
  );
};

// ----------------------------------------------------------------------

type PopProps = Omit<BoxProps, 'ref'> & {
  show?: boolean;
  from?: 'up' | 'down' | 'scale' | 'start' | 'end' | 'fade';
  delay?: number;
};

/** Stays in the layout and springs in or out, so nothing around it jumps. */
export const Pop: FC<PopProps> = ({ show = true, from = 'up', delay = 0, children, ...other }) => {
  const sign = useDirSign();
  const hidden = {
    opacity: 0,
    y: from === 'up' ? 10 : from === 'down' ? -10 : 0,
    x: from === 'start' ? -16 * sign : from === 'end' ? 16 * sign : 0,
    scale: from === 'scale' ? 0.8 : 1,
  };

  return (
    <Box
      component={m.div}
      initial={hidden}
      animate={show ? { opacity: 1, y: 0, x: 0, scale: 1 } : hidden}
      transition={{ ...SPRING, delay: show ? delay : 0 }}
      {...other}
    >
      {children}
    </Box>
  );
};

/** Two states in one cell; the one that is `on` shows. */
export const Swap: FC<{ on: boolean; a: ReactNode; b: ReactNode; sx?: BoxProps['sx'] }> = ({
  on,
  a,
  b,
  sx,
}) => (
  <Box sx={[{ display: 'inline-grid', alignItems: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}>
    {[a, b].map((node, i) => {
      const shown = on === (i === 1);
      return (
        <Box
          key={i}
          component={m.div}
          initial={false}
          animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.92 }}
          transition={SPRING}
          sx={{ gridArea: '1 / 1', display: 'flex', alignItems: 'center' }}
        >
          {node}
        </Box>
      );
    })}
  </Box>
);

// ----------------------------------------------------------------------

type TapProps = {
  /** Pointer is on the target. */
  on: boolean;
  /** Pointer is pressing; shows the ring. */
  press?: boolean;
  /** Where on the (relative) parent the tip lands. */
  at?: { x?: string | number; y?: string | number };
};

/** A pointer that glides onto its parent and clicks. Parent must be `position: relative`. */
export const Tap: FC<TapProps> = ({ on, press = false, at }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: 'absolute',
        insetInlineStart: at?.x ?? '50%',
        top: at?.y ?? '58%',
        width: 0,
        height: 0,
        zIndex: 5,
        pointerEvents: 'none',
      }}
    >
      <m.span
        initial={false}
        animate={press ? { opacity: [0.45, 0], scale: [0.4, 1.9] } : { opacity: 0, scale: 0.4 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          left: -14,
          top: -14,
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: theme.vars.palette.primary.main,
        }}
      />
      <m.svg
        width="22"
        height="24"
        viewBox="0 0 22 24"
        initial={{ opacity: 0, x: 26, y: 30 }}
        animate={
          on ? { opacity: 1, x: 0, y: 0, scale: press ? 0.86 : 1 } : { opacity: 0, x: 26, y: 30 }
        }
        transition={on ? SOFT : { duration: 0.2 }}
        style={{
          position: 'absolute',
          left: -3,
          top: -2,
          transformOrigin: '3px 2px',
          filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.28))',
        }}
      >
        <path
          d="M3 2 L3 18.5 L7.6 14.6 L10.6 21.4 L13.4 20.2 L10.5 13.5 L16.6 13.2 Z"
          fill={theme.vars.palette.text.primary}
          stroke={theme.vars.palette.background.paper}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </m.svg>
    </Box>
  );
};

// ----------------------------------------------------------------------

type TypedProps = { text: string; on: boolean; ltr?: boolean; caret?: boolean };

/** Text that is typed in. A wipe, not per-letter spans, so Persian letters stay joined. */
export const Typed: FC<TypedProps> = ({ text, on, ltr = false, caret = true }) => {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paused = useContext(PlaybackContext);
  const fromLeft = ltr || theme.direction !== 'rtl';
  const closed = fromLeft ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
  const duration = Math.min(1.1, 0.25 + text.length * 0.045);

  return (
    <Box
      component="span"
      dir={ltr ? 'ltr' : undefined}
      sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', minWidth: 0 }}
    >
      <m.span
        initial={{ clipPath: closed }}
        animate={{ clipPath: on ? 'inset(0 0% 0 0%)' : closed }}
        transition={on ? { duration, ease: steps(Math.max(2, text.length)) } : { duration: 0 }}
        style={{ whiteSpace: 'nowrap' }}
      >
        {text}
      </m.span>
      {caret && !reduced && !paused && (
        <m.span
          initial={{ opacity: 0 }}
          animate={{ opacity: on ? [1, 1, 0, 0] : 0 }}
          transition={
            on ? { duration: 0.9, times: [0, 0.5, 0.5, 1], repeat: Infinity } : { duration: 0 }
          }
          style={{
            width: 1.5,
            height: '1.1em',
            marginInlineStart: 2,
            background: theme.vars.palette.primary.main,
          }}
        />
      )}
    </Box>
  );
};

type NumProps = { value: number; format?: (value: number) => string; duration?: number };

/** A number that rolls to its new value whenever `value` changes. */
export const Num: FC<NumProps> = ({ value, format = String, duration = 0.8 }) => {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (v) => format(Math.round(v)));

  useEffect(() => {
    const controls = animate(motionValue, value, { duration, ease: EASE_OUT });
    return () => controls.stop();
  }, [motionValue, value, duration]);

  return <m.span className="ss02">{text}</m.span>;
};

// ----------------------------------------------------------------------

/** A raised panel: the card, table or dialog the picture is about. */
export const Surface: FC<Omit<BoxProps, 'ref'>> = ({ sx, ...other }) => (
  <Box
    sx={[
      (theme) => ({
        bgcolor: 'background.paper',
        borderRadius: 1.5,
        border: hairline(theme),
        boxShadow: theme.vars.customShadows.z8,
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    {...other}
  />
);

type LineProps = { w?: number | string; h?: number; strong?: boolean; sx?: BoxProps['sx'] };

/** A stand-in for a line of text the picture does not need to spell out. */
export const Line: FC<LineProps> = ({ w = 64, h = 8, strong = false, sx }) => (
  <Box
    sx={[
      (theme) => ({
        width: w,
        height: h,
        flexShrink: 0,
        borderRadius: h,
        bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], strong ? 0.32 : 0.16),
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  />
);

type FillProps = { value: number; hue?: Hue; h?: number; sx?: BoxProps['sx'] };

/** A progress track; the fill grows from the reading edge. */
export const Fill: FC<FillProps> = ({ value, hue = 'primary', h = 6, sx }) => {
  const theme = useTheme();

  return (
    <Box
      sx={[
        {
          height: h,
          borderRadius: h,
          overflow: 'hidden',
          bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.16),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <m.div
        initial={{ scaleX: 0 }}
        animate={{
          scaleX: Math.max(0, Math.min(1, value)),
          backgroundColor: theme.palette[hue].main,
        }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        style={{
          height: '100%',
          borderRadius: h,
          transformOrigin: theme.direction === 'rtl' ? '100% 50%' : '0% 50%',
        }}
      />
    </Box>
  );
};

type DiscProps = { hue?: Hue; size?: number; children: ReactNode; sx?: BoxProps['sx'] };

/** A soft round holder for an icon or a monogram. */
export const Disc: FC<DiscProps> = ({ hue = 'primary', size = 32, children, sx }) => (
  <Box
    sx={[
      (theme) => ({
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: '50%',
        fontSize: size * 0.42,
        fontWeight: 700,
        color: `${hue}.main`,
        bgcolor: tint(theme, hue, 0.14),
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
);

type BtnProps = {
  children: ReactNode;
  variant?: 'contained' | 'outlined' | 'soft';
  hue?: Hue | 'inherit';
  pressed?: boolean;
  dim?: boolean;
  sx?: BoxProps['sx'];
};

/** A drawn button. Holds the pointer, so it is `position: relative`. */
export const Btn: FC<BtnProps> = ({
  children,
  variant = 'contained',
  hue = 'primary',
  pressed = false,
  dim = false,
  sx,
}) => (
  <Box
    component={m.div}
    initial={false}
    animate={{ scale: pressed ? 0.94 : 1, opacity: dim ? 0.4 : 1 }}
    transition={SPRING}
    sx={[
      (theme) => ({
        position: 'relative',
        height: 30,
        px: 1.5,
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        borderRadius: 1,
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        ...(hue === 'inherit'
          ? {
              color: 'text.primary',
              border: hairline(theme, 0.32),
              ...(variant === 'contained' && {
                color: 'background.paper',
                bgcolor: 'text.primary',
                border: 0,
              }),
            }
          : {
              ...(variant === 'contained' && {
                color: `${hue}.contrastText`,
                bgcolor: `${hue}.main`,
              }),
              ...(variant === 'outlined' && {
                color: `${hue}.main`,
                border: `1px solid ${tint(theme, hue, 0.48)}`,
              }),
              ...(variant === 'soft' && { color: `${hue}.main`, bgcolor: tint(theme, hue, 0.16) }),
            }),
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
);

type TextProps = { children: ReactNode; sx?: BoxProps['sx'] };

/** Small secondary text. */
export const Cap: FC<TextProps> = ({ children, sx }) => (
  <Typography
    variant="caption"
    component="span"
    noWrap
    sx={[{ color: 'text.secondary', lineHeight: 1.4 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Typography>
);

/** A label or a value. */
export const Sub: FC<TextProps> = ({ children, sx }) => (
  <Typography
    variant="subtitle2"
    component="span"
    noWrap
    sx={[{ fontSize: 13, lineHeight: 1.4 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Typography>
);

/** Codes and order numbers: Latin, monospace, left to right. */
export const Mono: FC<TextProps> = ({ children, sx }) => (
  <Box
    component="span"
    dir="ltr"
    translate="no"
    sx={[
      {
        fontFamily: 'monospace',
        fontSize: 12.5,
        fontWeight: 600,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
);

/** One line of a drawn table. */
export const Row: FC<Omit<BoxProps, 'ref'>> = ({ sx, ...other }) => (
  <Box
    sx={[
      (theme) => ({
        height: 44,
        px: 1.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        borderTop: `1px dashed ${varAlpha(theme.vars.palette.grey['500Channel'], 0.2)}`,
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    {...other}
  />
);

type FieldProps = {
  label?: ReactNode;
  children?: ReactNode;
  active?: boolean;
  sx?: BoxProps['sx'];
};

/** A drawn text field. Holds the pointer, so it is `position: relative`. */
export const Field: FC<FieldProps> = ({ label, children, active = false, sx }) => (
  <Box
    sx={[
      (theme) => ({
        position: 'relative',
        height: 36,
        px: 1.25,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        minWidth: 0,
        borderRadius: 1,
        border: active ? `1.5px solid ${theme.vars.palette.text.primary}` : hairline(theme, 0.32),
        transition: 'border-color 200ms',
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {label && (
      <Box
        component="span"
        sx={{
          position: 'absolute',
          top: -8,
          insetInlineStart: 8,
          px: 0.5,
          fontSize: 10,
          lineHeight: '14px',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          color: 'text.secondary',
          bgcolor: 'background.paper',
        }}
      >
        {label}
      </Box>
    )}
    {children}
  </Box>
);
