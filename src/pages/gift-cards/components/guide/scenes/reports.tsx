import type { FC } from 'react';
import type { Hue } from '../kit';

import { m, useReducedMotion } from 'framer-motion';
import { useContext } from 'react';
import { TriangleAlert } from 'lucide-react';

import { Box, Stack, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import {
  Cap,
  Num,
  Pop,
  Row,
  Sub,
  Tap,
  Fill,
  mist,
  Mono,
  tint,
  Scene,
  Surface,
  hairline,
  EASE_OUT,
  PlaybackContext,
} from '../kit';

// ----------------------------------------------------------------------

const big = { fontSize: 30, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' };

const LIVE = [1700, 1700, 1700] as const;
const LIVE_STATE = [
  { pending: 3, inProgress: 4, oldest: 18 },
  { pending: 4, inProgress: 4, oldest: 19 },
  { pending: 2, inProgress: 4, oldest: 21 },
];

/** The queue as it is right now, refreshed on its own. */
export const ReportsLive: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paused = useContext(PlaybackContext);

  return (
    <Scene beats={LIVE}>
      {(beat) => {
        const state = LIVE_STATE[beat];

        return (
          <>
            <Stack direction="row" sx={{ width: 340, alignItems: 'center', gap: 1 }}>
              <Box sx={{ position: 'relative', width: 8, height: 8 }}>
                <Box
                  component={m.span}
                  animate={
                    reduced || paused ? { opacity: 0 } : { scale: [1, 2.6], opacity: [0.5, 0] }
                  }
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    bgcolor: 'success.main',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    bgcolor: 'success.main',
                  }}
                />
              </Box>
              <Sub>{t('gift-card.reports.now')}</Sub>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              <Surface sx={{ width: 163, p: 1.75, display: 'grid', gap: 1 }}>
                <Cap>{t('gift-card.reports.open-count')}</Cap>
                <Box sx={big}>
                  <Num value={state.pending + state.inProgress} duration={0.5} />
                </Box>
                {/* In progress is the track; the pending share is laid over its start. */}
                <Box sx={{ height: 6, borderRadius: 3, overflow: 'hidden', bgcolor: 'info.main' }}>
                  <m.div
                    initial={false}
                    animate={{ scaleX: state.pending / (state.pending + state.inProgress) }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                    style={{
                      height: '100%',
                      background: theme.vars.palette.warning.main,
                      transformOrigin: theme.direction === 'rtl' ? '100% 50%' : '0% 50%',
                    }}
                  />
                </Box>
                <Cap sx={{ fontSize: 10.5 }}>
                  {t('gift-card.reports.open-caption', {
                    pending: state.pending,
                    inProgress: state.inProgress,
                  })}
                </Cap>
              </Surface>

              <Surface sx={{ width: 163, p: 1.75, display: 'grid', gap: 1 }}>
                <Cap>{t('gift-card.reports.oldest-age')}</Cap>
                <Box sx={{ ...big, color: 'success.main' }}>
                  <Num value={state.oldest} duration={0.5} />
                </Box>
                <Fill value={state.oldest / 60} hue="success" />
                <Cap sx={{ fontSize: 10.5 }}>
                  {t('gift-card.reports.sla-caption', { minutes: 60 })}
                </Cap>
              </Surface>
            </Stack>

            <Box
              sx={{
                width: 340,
                height: 2,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: tint(theme, 'success', 0.16),
              }}
            >
              <m.div
                key={beat}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.7, ease: 'linear' }}
                style={{
                  height: '100%',
                  background: theme.vars.palette.success.main,
                  transformOrigin: theme.direction === 'rtl' ? '100% 50%' : '0% 50%',
                }}
              />
            </Box>
          </>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const RANGE = [1100, 700, 500, 2700] as const;
const TILES: { key: string; wide: number; narrow: number; format?: (v: number) => string }[] = [
  { key: 'period-orders', wide: 412, narrow: 96 },
  { key: 'completion-rate', wide: 94, narrow: 97, format: (v) => `${v}%` },
  { key: 'period-settled', wide: 386, narrow: 91 },
  { key: 'period-margin', wide: 1840, narrow: 430, format: (v) => v.toLocaleString('en-US') },
];

/** Narrowing the range re-counts every figure under it. */
export const ReportsRange: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={RANGE}>
      {(beat) => {
        const narrow = beat >= 3;

        return (
          <>
            <Surface sx={{ position: 'relative', width: 340, p: 1.5, display: 'grid', gap: 1 }}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                <Sub sx={{ flex: 1 }}>{t('gift-card.reports.range')}</Sub>
                <Label color={narrow ? 'primary' : 'default'}>
                  <Num value={narrow ? 7 : 30} duration={0.5} />
                  &nbsp;{t('gift-card.guide.sample.days')}
                </Label>
              </Stack>
              <Box
                sx={{
                  position: 'relative',
                  height: 10,
                  borderRadius: 5,
                  bgcolor: mist(theme, 0.16),
                }}
              >
                <m.div
                  initial={false}
                  animate={{ scaleX: narrow ? 7 / 30 : 1 }}
                  transition={{ duration: 0.7, ease: EASE_OUT }}
                  style={{
                    height: '100%',
                    borderRadius: 5,
                    background: theme.vars.palette.primary.main,
                    // The range always ends today: it shrinks toward the far edge.
                    transformOrigin: theme.direction === 'rtl' ? '0% 50%' : '100% 50%',
                  }}
                />
              </Box>
              <Tap on={beat === 1 || beat === 2} press={beat === 2} at={{ x: '70%', y: '74%' }} />
            </Surface>

            <Box sx={{ display: 'grid', gridTemplateColumns: '164px 164px', gap: 1.5 }}>
              {TILES.map((tile) => (
                <Surface key={tile.key} sx={{ p: 1.5, display: 'grid', gap: 0.75 }}>
                  <Cap sx={{ fontSize: 11 }}>{t(`gift-card.reports.${tile.key}`)}</Cap>
                  <Box sx={{ ...big, fontSize: 22 }}>
                    <Num
                      value={narrow ? tile.narrow : tile.wide}
                      format={tile.format}
                      duration={0.9}
                    />
                  </Box>
                </Surface>
              ))}
            </Box>
          </>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const PER_DAY = [900, 1900, 700, 500, 2600] as const;
const SEGMENTS: { status: string; hue: Hue }[] = [
  { status: 'COMPLETED', hue: 'success' },
  { status: 'PARTIALLY_COMPLETED', hue: 'warning' },
  { status: 'REJECTED', hue: 'error' },
];
const DAYS = [
  [38, 6, 4],
  [52, 4, 8],
  [44, 10, 2],
  [66, 6, 6],
  [58, 2, 10],
  [72, 8, 4],
  [61, 5, 3],
];

/** Each day stacked by how its orders ended, as a chart or as a table. */
export const ReportsPerDay: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={PER_DAY} rest={1}>
      {(beat) => {
        const table = beat >= 4;

        return (
          <Surface sx={{ width: 340, p: 1.75, display: 'grid', gap: 1.5 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Stack direction="row" sx={{ flex: 1, gap: 1, alignItems: 'center', minWidth: 0 }}>
                {SEGMENTS.map((segment) => (
                  <Stack
                    key={segment.status}
                    direction="row"
                    sx={{ alignItems: 'center', gap: 0.5 }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: 0.5,
                        bgcolor: `${segment.hue}.main`,
                      }}
                    />
                    <Cap sx={{ fontSize: 10 }}>{t(`gift-card.status.${segment.status}`)}</Cap>
                  </Stack>
                ))}
              </Stack>
              <Stack
                direction="row"
                sx={{
                  position: 'relative',
                  p: 0.25,
                  borderRadius: 1,
                  border: hairline(theme, 0.24),
                }}
              >
                {(['show-chart', 'show-table'] as const).map((key, i) => (
                  <Box
                    key={key}
                    sx={{
                      px: 1,
                      height: 22,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 0.75,
                      fontSize: 11,
                      fontWeight: 700,
                      color: table === (i === 1) ? 'text.primary' : 'text.disabled',
                      bgcolor: table === (i === 1) ? mist(theme, 0.16) : 'transparent',
                      transition: 'background-color 250ms, color 250ms',
                    }}
                  >
                    {t(`gift-card.reports.${key}`)}
                  </Box>
                ))}
                <Tap on={beat === 2 || beat === 3} press={beat === 3} at={{ x: '74%', y: '60%' }} />
              </Stack>
            </Stack>

            <Box sx={{ display: 'grid', height: 150 }}>
              <Pop show={!table} from="fade" sx={{ gridArea: '1 / 1' }}>
                <Stack
                  direction="row"
                  sx={{
                    height: 150,
                    gap: 1.5,
                    px: 0.5,
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    borderBottom: hairline(theme, 0.24),
                  }}
                >
                  {DAYS.map((day, i) => (
                    <Box
                      key={i}
                      component={m.div}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: beat >= 1 ? 1 : 0 }}
                      transition={{
                        duration: 0.7,
                        ease: EASE_OUT,
                        delay: beat >= 1 ? i * 0.07 : 0,
                      }}
                      sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column-reverse',
                        gap: '2px',
                        transformOrigin: 'bottom',
                      }}
                    >
                      {day.map((count, s) => (
                        <Box
                          key={s}
                          sx={{
                            height: count * 1.6,
                            borderRadius: 0.5,
                            bgcolor: `${SEGMENTS[s].hue}.main`,
                          }}
                        />
                      ))}
                    </Box>
                  ))}
                </Stack>
              </Pop>
              <Pop show={table} from="up" sx={{ gridArea: '1 / 1' }}>
                {DAYS.slice(0, 4).map((day, i) => (
                  <Row key={i} sx={{ height: 37, px: 0.5, ...(i === 0 && { borderTop: 0 }) }}>
                    <Cap sx={{ flex: 1 }}>
                      <span dir="ltr">08/{String(i + 14)}</span>
                    </Cap>
                    {day.map((count, s) => (
                      <Mono key={s} sx={{ width: 34, color: `${SEGMENTS[s].hue}.main` }}>
                        {count}
                      </Mono>
                    ))}
                  </Row>
                ))}
              </Pop>
            </Box>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const MARGIN = [800, 1900, 2800] as const;
const BARS = [
  { name: 'Steam · US', value: 620, cost: true },
  { name: 'PlayStation · TR', value: 480, cost: true },
  { name: 'Netflix · SA', value: 410, cost: false },
  { name: 'Apple · US', value: 250, cost: true },
];

/** Margin per platform and region; orders with no cost on file stand out. */
export const ReportsMargin: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const origin = theme.direction === 'rtl' ? '100% 50%' : '0% 50%';

  return (
    <Scene beats={MARGIN}>
      {(beat) => (
        <Surface sx={{ width: 340, p: 1.75, display: 'grid', gap: 1.25 }}>
          <Sub>{t('gift-card.fields.margin')}</Sub>
          {BARS.map((bar, i) => {
            const flagged = !bar.cost && beat >= 2;

            return (
              <Box key={bar.name} sx={{ display: 'grid', gap: 0.5 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                  <Cap sx={{ fontSize: 11 }}>
                    <span dir="ltr">{bar.name}</span>
                  </Cap>
                  <Cap
                    sx={{ fontSize: 11, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
                  >
                    <Num value={beat >= 1 ? bar.value : 0} duration={1} />
                  </Cap>
                </Stack>
                <Box sx={{ height: 10 }}>
                  <m.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: beat >= 1 ? 1 : 0 }}
                    transition={{ duration: 0.9, ease: EASE_OUT, delay: beat >= 1 ? i * 0.1 : 0 }}
                    style={{
                      width: `${(bar.value / 620) * 100}%`,
                      height: '100%',
                      borderRadius: 5,
                      transformOrigin: origin,
                      background: flagged
                        ? `repeating-linear-gradient(135deg, ${theme.vars.palette.warning.main} 0 5px, ${tint(theme, 'warning', 0.4)} 5px 10px)`
                        : theme.vars.palette.primary.main,
                    }}
                  />
                </Box>
              </Box>
            );
          })}
          <Pop show={beat >= 2} sx={{ justifySelf: 'start' }}>
            <Label color="warning" startIcon={<TriangleAlert size={12} />}>
              {t('gift-card.reports.margin-missing-cost', { count: 3 })}
            </Label>
          </Pop>
        </Surface>
      )}
    </Scene>
  );
};
