import type { FC } from 'react';
import type { Hue } from '../kit';

import { m } from 'framer-motion';
import { Hand, Clock, RefreshCw } from 'lucide-react';

import { Box, Chip, Stack, Switch, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import {
  Btn,
  Cap,
  Num,
  Pop,
  Row,
  Sub,
  Tap,
  Fill,
  Mono,
  tint,
  Scene,
  SPRING,
  Surface,
} from '../kit';

// ----------------------------------------------------------------------

const ROW = 44;

type Order = { no: string; brand: string; item: string; age: number; mine?: boolean };

const ORDERS: Order[] = [
  { no: 'GC-10482', brand: 'Steam', item: 'US · 50 USD', age: 4, mine: true },
  { no: 'GC-10481', brand: 'PlayStation', item: 'TR · 500 TRY', age: 11 },
  { no: 'GC-10479', brand: 'Netflix', item: 'SA · 100 SAR', age: 23, mine: true },
  { no: 'GC-10476', brand: 'Apple', item: 'US · 25 USD', age: 38 },
];

const NEW_ORDER: Order = { no: 'GC-10483', brand: 'Google Play', item: 'US · 10 USD', age: 0 };

/** Same thresholds as the real age cell: amber at 75% of the deadline, red past it. */
const ageTone = (age: number): Hue | 'default' =>
  age >= 60 ? 'error' : age >= 45 ? 'warning' : 'default';

const OrderRow: FC<{ order: Order; showOwner?: boolean; lit?: boolean }> = ({
  order,
  showOwner = false,
  lit = false,
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Row
      sx={{
        position: 'relative',
        bgcolor: lit ? tint(theme, 'primary', 0.08) : 'transparent',
        transition: 'background-color 400ms',
      }}
    >
      <Mono sx={{ width: 76, color: 'primary.main' }}>{order.no}</Mono>
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Sub>{order.brand}</Sub>
        <Cap sx={{ fontSize: 10.5 }}>
          <span dir="ltr">{order.item}</span>
        </Cap>
      </Stack>
      {showOwner && order.mine && (
        <Chip size="small" variant="soft" color="info" label={t('gift-card.queue.you')} />
      )}
      <Label color={ageTone(order.age)} className="ss02">
        {t('gift-card.queue.age-minutes', { minutes: order.age })}
      </Label>
    </Row>
  );
};

const Head: FC<{ spin?: boolean; open: number }> = ({ spin = false, open }) => {
  const { t } = useTranslate('common');

  return (
    <Stack direction="row" sx={{ px: 1.5, height: 42, alignItems: 'center', gap: 1 }}>
      <Sub sx={{ flex: 1 }}>{t('gift-card.queue.title')}</Sub>
      <Label className="ss02">
        {t('gift-card.reports.open-count')}: <Num value={open} />
      </Label>
      <Box
        component={m.span}
        animate={{ rotate: spin ? 360 : 0 }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        sx={{ display: 'grid', color: 'text.secondary' }}
      >
        <RefreshCw size={14} />
      </Box>
    </Stack>
  );
};

// ----------------------------------------------------------------------

const OVERVIEW = [1000, 1500, 1500, 1600] as const;

/** A new order lands on top of the list by itself. */
export const QueueOverview: FC = () => (
  <Scene beats={OVERVIEW}>
    {(beat) => (
      <Surface sx={{ width: 344, overflow: 'hidden' }}>
        <Head spin={beat === 1} open={beat >= 1 ? 4 : 3} />
        <Box sx={{ position: 'relative', height: ROW * 4 }}>
          <Box
            component={m.div}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={beat >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{ ...SPRING, delay: beat >= 1 ? 0.15 : 0 }}
            sx={{ position: 'absolute', inset: 0, bottom: 'auto' }}
          >
            <OrderRow order={NEW_ORDER} lit={beat === 1 || beat === 2} />
          </Box>
          {ORDERS.slice(0, 3).map((order, i) => (
            <Box
              key={order.no}
              component={m.div}
              initial={{ y: i * ROW }}
              animate={{ y: (i + (beat >= 1 ? 1 : 0)) * ROW }}
              transition={SPRING}
              sx={{ position: 'absolute', inset: 0, bottom: 'auto' }}
            >
              <OrderRow order={order} />
            </Box>
          ))}
        </Box>
      </Surface>
    )}
  </Scene>
);

// ----------------------------------------------------------------------

const SLA = [900, 1700, 1700, 1800] as const;
const SLA_AGE = [41, 52, 63, 63];

/** The wait climbs through amber into red as the deadline passes. */
export const QueueSla: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={SLA}>
      {(beat) => {
        const age = SLA_AGE[beat];
        const tone = ageTone(age);
        const color = tone === 'default' ? 'text.primary' : `${tone}.main`;

        return (
          <>
            <Stack direction="row" spacing={1}>
              <Label className="ss02">{t('gift-card.reports.open-count')}: 4</Label>
              <Label color={beat >= 2 ? 'error' : 'success'} className="ss02">
                {t('gift-card.queue.breached')}: <Num value={beat >= 2 ? 1 : 0} duration={0.3} />
              </Label>
            </Stack>
            <Surface sx={{ width: 320, p: 2, display: 'grid', gap: 1.5 }}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25 }}>
                <Mono sx={{ color: 'primary.main' }}>GC-10476</Mono>
                <Sub sx={{ flex: 1 }}>Apple</Sub>
                <Box sx={{ display: 'grid', color, transition: 'color 300ms' }}>
                  <Clock size={16} />
                </Box>
              </Stack>
              <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1 }}>
                <Box
                  className="ss02"
                  sx={{
                    fontSize: 30,
                    fontWeight: 800,
                    lineHeight: 1,
                    color,
                    transition: 'color 300ms',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  <Num value={age} duration={1.4} />
                </Box>
                <Cap>{t('gift-card.fields.age')}</Cap>
              </Stack>
              <Fill value={age / 60} hue={tone === 'default' ? 'primary' : tone} h={8} />
              <Cap>{t('gift-card.reports.sla-caption', { minutes: 60 })}</Cap>
            </Surface>
          </>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const FILTERS = [1000, 800, 1700, 1700] as const;

/** "My orders" leaves only what the operator has picked up. */
export const QueueFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={FILTERS}>
      {(beat) => {
        const mineOnly = beat >= 2;
        let slot = 0;

        return (
          <Surface sx={{ width: 344, overflow: 'hidden' }}>
            <Stack direction="row" sx={{ px: 1.5, height: 50, alignItems: 'center', gap: 1 }}>
              <Chip
                size="small"
                variant="soft"
                color="warning"
                label={t('gift-card.status.PENDING')}
              />
              <Chip
                size="small"
                variant="soft"
                color="info"
                label={t('gift-card.status.IN_PROGRESS')}
              />
              <Box sx={{ flex: 1 }} />
              <Stack direction="row" sx={{ position: 'relative', alignItems: 'center' }}>
                <Cap sx={{ color: 'text.primary' }}>{t('gift-card.queue.assigned-to-me')}</Cap>
                <Switch size="small" checked={mineOnly} readOnly tabIndex={-1} />
                <Tap on={beat === 1 || beat === 2} press={beat === 2} at={{ x: '78%', y: '55%' }} />
              </Stack>
            </Stack>
            <Box sx={{ position: 'relative', height: ROW * 4 }}>
              {ORDERS.map((order, i) => {
                const hidden = mineOnly && !order.mine;
                const y = (mineOnly ? slot : i) * ROW;
                if (!hidden) slot += 1;

                return (
                  <Box
                    key={order.no}
                    component={m.div}
                    initial={{ y: i * ROW }}
                    animate={{ y, opacity: hidden ? 0 : 1 }}
                    transition={SPRING}
                    sx={{ position: 'absolute', inset: 0, bottom: 'auto' }}
                  >
                    <OrderRow order={order} showOwner />
                  </Box>
                );
              })}
            </Box>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const OPEN = [900, 700, 500, 2600] as const;

/** A click on a row opens the order. */
export const QueueOpen: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={OPEN}>
      {(beat) => (
        <Box sx={{ position: 'relative', width: 344, height: 232 }}>
          <Pop show={beat < 3} from="start" sx={{ position: 'absolute', inset: 0 }}>
            <Surface sx={{ overflow: 'hidden' }}>
              <Head open={4} />
              {ORDERS.map((order, i) => (
                <Box key={order.no} sx={{ position: 'relative' }}>
                  <OrderRow order={order} lit={i === 1 && beat >= 1} />
                  {i === 1 && (
                    <Tap on={beat === 1 || beat === 2} press={beat === 2} at={{ x: '30%' }} />
                  )}
                </Box>
              ))}
            </Surface>
          </Pop>
          <Pop show={beat >= 3} from="end" sx={{ position: 'absolute', inset: 0 }}>
            <Surface sx={{ p: 2, display: 'grid', gap: 1.5 }}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                <Sub sx={{ flex: 1, fontSize: 15 }}>
                  {t('gift-card.order.title', { number: '' })}
                  <Mono sx={{ fontSize: 14 }}>GC-10481</Mono>
                </Sub>
                <Chip
                  size="small"
                  variant="soft"
                  color="warning"
                  label={t('gift-card.status.PENDING')}
                />
              </Stack>
              <Stack
                direction="row"
                sx={(theme) => ({
                  p: 1.25,
                  gap: 1.25,
                  alignItems: 'center',
                  borderRadius: 1,
                  border: `1px solid ${tint(theme, 'warning', 0.4)}`,
                  color: 'warning.main',
                })}
              >
                <Hand size={18} />
                <Sub sx={{ flex: 1, color: 'text.primary', fontSize: 12 }}>
                  {t('gift-card.order.claim-hint-title')}
                </Sub>
                <Btn>{t('gift-card.actions.claim')}</Btn>
              </Stack>
              <Stack sx={{ gap: 1 }}>
                <Sub>PlayStation</Sub>
                <Cap>
                  <span dir="ltr">TR · 500 TRY</span>
                </Cap>
              </Stack>
            </Surface>
          </Pop>
        </Box>
      )}
    </Scene>
  );
};
