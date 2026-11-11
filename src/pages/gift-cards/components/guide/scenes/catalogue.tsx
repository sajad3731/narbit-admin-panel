import type { FC } from 'react';

import { m } from 'framer-motion';
import { Lock, Star, TriangleAlert } from 'lucide-react';

import { Box, Chip, Stack, Switch, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import {
  Cap,
  Num,
  Pop,
  Row,
  Sub,
  Tap,
  Disc,
  Line,
  Mono,
  Swap,
  tint,
  Scene,
  SPRING,
  Surface,
  hairline,
  EASE_OUT,
} from '../kit';

// ----------------------------------------------------------------------

const PLATFORM = [600, 800, 800, 800, 2400] as const;

/** A platform card fills in: logo, names, category, bestseller, how to use it. */
export const CataloguePlatform: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={PLATFORM}>
      {(beat) => (
        <Surface sx={{ width: 320, p: 2.25, display: 'grid', gap: 1.75 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
            <Pop show={beat >= 1} from="scale">
              <Disc size={48}>S</Disc>
            </Pop>
            <Pop show={beat >= 1} delay={0.08} sx={{ flex: 1, minWidth: 0, display: 'grid' }}>
              <Sub sx={{ fontSize: 16 }}>Steam</Sub>
              <Cap>{t('gift-card.guide.sample.platform-fa')}</Cap>
            </Pop>
            <Switch size="small" checked={beat >= 1} readOnly tabIndex={-1} />
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', height: 24 }}>
            <Pop show={beat >= 2} from="scale">
              <Chip size="small" variant="outlined" label={t('gift-card.category.GAMES')} />
            </Pop>
            <Pop show={beat >= 3} from="scale">
              <Label color="warning" startIcon={<Star size={12} fill="currentColor" />}>
                {t('gift-card.fields.bestseller')}
              </Label>
            </Pop>
          </Stack>

          <Pop show={beat >= 4} sx={{ display: 'grid', gap: 1 }}>
            <Cap>{t('gift-card.fields.instructions')}</Cap>
            {[220, 250, 170].map((w, i) => (
              <Stack key={w} direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                <Cap sx={{ width: 10, color: 'primary.main', fontWeight: 700 }}>{i + 1}</Cap>
                <Line w={w} />
              </Stack>
            ))}
          </Pop>
        </Surface>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const REGION = [700, 900, 500, 500, 2600] as const;
const REGIONS = [
  { country: 'US', currency: 'USD', fee: '2.5' },
  { country: 'TR', currency: 'TRY', fee: '3' },
  { country: 'SA', currency: 'SAR', fee: '4' },
];

/** One platform, several regions, each with its own currency and fee. */
export const CatalogueRegion: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const stroke = tint(theme, 'primary', 0.5);

  return (
    <Scene beats={REGION}>
      {(beat) => (
        <Stack sx={{ alignItems: 'center', width: 348 }}>
          <Surface sx={{ px: 1.5, py: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Disc size={28}>S</Disc>
            <Sub>Steam</Sub>
          </Surface>

          {/* Symmetric, so it reads the same in both directions. */}
          <svg width="348" height="44" viewBox="0 0 348 44" fill="none">
            {[58, 174, 290].map((x, i) => (
              <m.path
                key={x}
                d={
                  x === 174
                    ? 'M174 0 V44'
                    : `M174 0 V16 Q174 22 ${x < 174 ? 168 : 180} 22 H${x < 174 ? x + 6 : x - 6} Q${x} 22 ${x} 28 V44`
                }
                stroke={stroke}
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: beat >= 1 ? 1 : 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: beat >= 1 ? i * 0.08 : 0 }}
              />
            ))}
          </svg>

          <Stack direction="row" spacing={1.5}>
            {REGIONS.map((region, i) => (
              <Pop
                key={region.country}
                show={beat >= 2 + Math.min(i, 1)}
                delay={i === 2 ? 0.12 : 0}
              >
                <Surface sx={{ width: 106, p: 1.25, display: 'grid', gap: 0.75 }}>
                  <Stack direction="row" sx={{ alignItems: 'baseline', gap: 0.75 }}>
                    <Mono sx={{ fontSize: 15 }}>{region.country}</Mono>
                    <Mono sx={{ fontSize: 11, color: 'text.secondary' }}>{region.currency}</Mono>
                  </Stack>
                  <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.fields.fee-percent')}</Cap>
                  <Sub sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    <span dir="ltr">{region.fee}%</span>
                  </Sub>
                </Surface>
              </Pop>
            ))}
          </Stack>

          <Pop show={beat >= 4} sx={{ mt: 1.5 }}>
            <Label color="warning" startIcon={<TriangleAlert size={12} />}>
              SA · {t('gift-card.fields.region-warning')}
            </Label>
          </Pop>
        </Stack>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const AMOUNT = [1000, 700, 500, 2800] as const;
const AMOUNTS = [
  { face: 10, price: 1040 },
  { face: 25, price: 2590 },
  { face: 50, price: 5150 },
];
const money = (cents: number) => (cents / 100).toFixed(2);

/** A new price becomes a new version; the order placed earlier keeps the old one. */
export const CatalogueAmount: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={AMOUNT}>
      {(beat) => {
        const changed = beat >= 3;

        return (
          <>
            <Stack direction="row" spacing={1.5}>
              {AMOUNTS.map((amount, i) => {
                const target = i === 1;

                return (
                  <Surface
                    key={amount.face}
                    sx={{
                      position: 'relative',
                      width: 106,
                      p: 1.25,
                      display: 'grid',
                      gap: 0.5,
                      ...(target && beat >= 1 && { borderColor: tint(theme, 'primary', 0.6) }),
                      transition: 'border-color 300ms',
                    }}
                  >
                    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
                      <Cap sx={{ flex: 1, fontSize: 10.5 }}>{t('gift-card.fields.face-value')}</Cap>
                      {target && (
                        <Swap
                          on={changed}
                          a={<Label>v1</Label>}
                          b={<Label color="primary">v2</Label>}
                        />
                      )}
                    </Stack>
                    <Mono sx={{ fontSize: 15 }}>{amount.face} USD</Mono>
                    <Cap sx={{ fontSize: 10.5, mt: 0.5 }}>{t('gift-card.fields.price-usdt')}</Cap>
                    <Mono sx={{ color: target && changed ? 'primary.main' : 'text.primary' }}>
                      {target ? (
                        <Num value={changed ? 2640 : amount.price} format={money} duration={0.9} />
                      ) : (
                        money(amount.price)
                      )}
                    </Mono>
                    {target && (
                      <Tap on={beat === 1 || beat === 2} press={beat === 2} at={{ y: '82%' }} />
                    )}
                  </Surface>
                );
              })}
            </Stack>

            <Surface sx={{ width: 348, mt: 0.5 }}>
              <Row sx={{ borderTop: 0 }}>
                <Box sx={{ display: 'grid', color: 'text.secondary' }}>
                  <Lock size={14} />
                </Box>
                <Mono sx={{ color: 'primary.main' }}>GC-10471</Mono>
                <Cap sx={{ flex: 1 }}>
                  <span dir="ltr">25 USD</span>
                </Cap>
                <Label>v1</Label>
                <Mono>{money(2590)}</Mono>
              </Row>
            </Surface>
          </>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const STATUS = [1000, 700, 500, 2600] as const;
const ITEMS = ['Steam', 'PlayStation', 'Netflix'];

/** The switch takes an item off sale without deleting it. */
export const CatalogueStatus: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={STATUS}>
      {(beat) => (
        <Surface sx={{ width: 340, overflow: 'hidden' }}>
          <Stack
            direction="row"
            sx={{ px: 1.5, height: 36, alignItems: 'center', borderBottom: hairline(theme) }}
          >
            <Cap sx={{ flex: 1 }}>{t('gift-card.fields.platform')}</Cap>
            <Cap>{t('gift-card.fields.status')}</Cap>
          </Stack>
          {ITEMS.map((name, i) => {
            const off = i === 1 && beat >= 3;

            return (
              <Row key={name} sx={{ height: 52, ...(i === 0 && { borderTop: 0 }) }}>
                <Box
                  component={m.div}
                  initial={false}
                  animate={{ opacity: off ? 0.45 : 1 }}
                  transition={SPRING}
                  sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}
                >
                  <Disc size={30} hue={off ? 'info' : 'primary'}>
                    {name[0]}
                  </Disc>
                  <Sub>{name}</Sub>
                </Box>
                <Swap
                  on={off}
                  sx={{ justifyItems: 'end' }}
                  a={
                    <Chip
                      size="small"
                      variant="soft"
                      color="success"
                      label={t('gift-card.catalogue-status.ACTIVE')}
                    />
                  }
                  b={
                    <Chip
                      size="small"
                      variant="soft"
                      label={t('gift-card.catalogue-status.INACTIVE')}
                    />
                  }
                />
                <Box sx={{ position: 'relative', display: 'flex' }}>
                  <Switch size="small" checked={!off} readOnly tabIndex={-1} />
                  {i === 1 && <Tap on={beat === 1 || beat === 2} press={beat === 2} />}
                </Box>
              </Row>
            );
          })}
        </Surface>
      )}
    </Scene>
  );
};
