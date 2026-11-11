import type { FC } from 'react';
import type { DiscountState } from '@/domains/gift-cards/utils/discount-rules';

import { m } from 'framer-motion';
import { Copy, Check, Search, Download, FileSpreadsheet } from 'lucide-react';

import { Box, Stack, Switch, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import { DiscountStateChip } from '../../../discount-codes/components/discount-bits';
import {
  Cap,
  Num,
  Pop,
  Row,
  Sub,
  Tap,
  Disc,
  Fill,
  Line,
  mist,
  Mono,
  tint,
  Field,
  Scene,
  Typed,
  SPRING,
  Surface,
  hairline,
} from '../kit';

// ----------------------------------------------------------------------

const STATES: DiscountState[] = ['ACTIVE', 'SCHEDULED', 'INACTIVE', 'EXPIRED', 'DELETED'];
const OVERVIEW = [1500, 1200, 1200, 1200, 1500] as const;

/** One code, the five states it can be in. */
export const DiscountOverview: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={OVERVIEW} rest={0}>
      {(beat) => {
        const state = STATES[beat];
        const live = state === 'ACTIVE';

        return (
          <>
            <Surface
              sx={{
                position: 'relative',
                width: 320,
                display: 'flex',
                overflow: 'hidden',
                opacity: live ? 1 : 0.78,
                transition: 'opacity 300ms',
              }}
            >
              <Stack
                sx={{
                  width: 96,
                  py: 2.5,
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: live ? 'primary.contrastText' : 'text.secondary',
                  bgcolor: live ? 'primary.main' : mist(theme, 0.16),
                  transition: 'background-color 300ms, color 300ms',
                }}
              >
                <Box sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>
                  <span dir="ltr">20%</span>
                </Box>
                <Box sx={{ mt: 0.5, fontSize: 11, fontWeight: 600 }}>
                  {t('gift-card.discount.target.FEE')}
                </Box>
              </Stack>
              <Box
                sx={{ width: 0, my: 1.5, borderInlineStart: `2px dashed ${mist(theme, 0.32)}` }}
              />
              <Stack sx={{ flex: 1, minWidth: 0, p: 2, gap: 1, justifyContent: 'center' }}>
                <Mono
                  sx={{
                    fontSize: 18,
                    ...(state === 'DELETED' && {
                      color: 'text.disabled',
                      textDecoration: 'line-through',
                    }),
                  }}
                >
                  YALDA20
                </Mono>
                <Cap>{t('gift-card.discount.cap', { amount: '500,000' })}</Cap>
              </Stack>
            </Surface>

            <Stack
              direction="row"
              sx={{ gap: 0.75, flexWrap: 'wrap', justifyContent: 'center', width: 340 }}
            >
              {STATES.map((item) => (
                <Box
                  key={item}
                  component={m.div}
                  initial={false}
                  animate={{ opacity: item === state ? 1 : 0.35, scale: item === state ? 1.06 : 1 }}
                  transition={SPRING}
                >
                  <DiscountStateChip state={item} />
                </Box>
              ))}
            </Stack>
          </>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const FIND = [800, 1200, 1200, 700, 500, 1800] as const;
const CODES = [
  { code: 'YALDA20', value: '20%', match: true },
  { code: 'WELCOME10', value: '10%', match: false },
  { code: 'YALDA-VIP', value: '35%', match: true },
  { code: 'NOROOZ15', value: '15%', match: false },
];

/** Search narrows the list; the copy button takes the code as users type it. */
export const DiscountFind: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={FIND}>
      {(beat) => {
        const filtered = beat >= 2;
        const copied = beat >= 5;
        let slot = 0;

        return (
          <Surface sx={{ width: 340, overflow: 'hidden' }}>
            <Box sx={{ p: 1.5 }}>
              <Field active={beat >= 1 && beat < 3} label={t('gift-card.discount.fields.search')}>
                <Box sx={{ display: 'grid', color: 'text.secondary' }}>
                  <Search size={14} />
                </Box>
                <Mono>
                  <Typed text="YALDA" on={beat >= 1} ltr caret={beat < 3} />
                </Mono>
              </Field>
            </Box>
            <Box sx={{ position: 'relative', height: 44 * 4 }}>
              {CODES.map((item, i) => {
                const hidden = filtered && !item.match;
                const y = (filtered ? slot : i) * 44;
                if (!hidden) slot += 1;

                return (
                  <Box
                    key={item.code}
                    component={m.div}
                    initial={{ y: i * 44 }}
                    animate={{ y, opacity: hidden ? 0 : 1 }}
                    transition={SPRING}
                    sx={{ position: 'absolute', inset: 0, bottom: 'auto' }}
                  >
                    <Row>
                      <Mono sx={{ width: 96 }}>{item.code}</Mono>
                      <Box
                        sx={{
                          position: 'relative',
                          display: 'grid',
                          color: i === 0 && copied ? 'success.main' : 'text.secondary',
                        }}
                      >
                        {i === 0 && copied ? <Check size={14} /> : <Copy size={14} />}
                        {i === 0 && <Tap on={beat === 3 || beat === 4} press={beat === 4} />}
                      </Box>
                      <Box sx={{ flex: 1 }} />
                      <Cap sx={{ color: 'text.primary' }}>
                        <span dir="ltr">{item.value}</span>
                      </Cap>
                      <DiscountStateChip state={i === 3 ? 'EXPIRED' : 'ACTIVE'} />
                    </Row>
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

const DETAIL = [1400, 1500, 1500] as const;
const TABS = ['details', 'audience', 'orders'] as const;

/** The code's page: its switch, its numbers, and three tabs. */
export const DiscountDetail: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={DETAIL} rest={0}>
      {(beat) => (
        <>
          <Surface sx={{ width: 344, p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Mono sx={{ fontSize: 16 }}>YALDA20</Mono>
            <DiscountStateChip state="ACTIVE" />
            <Box sx={{ flex: 1 }} />
            <Switch size="small" checked readOnly tabIndex={-1} />
          </Surface>

          <Stack direction="row" spacing={1}>
            <Surface sx={{ width: 108, p: 1.25, display: 'grid', gap: 0.5 }}>
              <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.discount.tabs.orders')}</Cap>
              <Sub sx={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
                <Num value={58} />
              </Sub>
            </Surface>
            <Surface sx={{ width: 108, p: 1.25, display: 'grid', gap: 0.5 }}>
              <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.discount.fields.max-users')}</Cap>
              <Sub sx={{ fontSize: 13 }}>
                {t('gift-card.discount.stats.of', { used: 42, max: 100 })}
              </Sub>
              <Fill value={0.42} h={4} />
            </Surface>
            <Surface sx={{ width: 108, p: 1.25, display: 'grid', gap: 0.5 }}>
              <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.discount.stats.audience')}</Cap>
              <Sub sx={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
                <Num value={120} />
              </Sub>
            </Surface>
          </Stack>

          <Surface sx={{ width: 344, overflow: 'hidden' }}>
            <Stack direction="row" sx={{ px: 1, borderBottom: hairline(theme) }}>
              {TABS.map((tab, i) => (
                <Box
                  key={tab}
                  sx={{
                    position: 'relative',
                    px: 1.25,
                    height: 36,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                    color: beat === i ? 'text.primary' : 'text.secondary',
                    transition: 'color 250ms',
                  }}
                >
                  {t(`gift-card.discount.tabs.${tab}`)}
                  {beat === i && (
                    <Box
                      component={m.span}
                      layoutId="guide-scene-tab"
                      transition={SPRING}
                      sx={{
                        position: 'absolute',
                        insetInline: 8,
                        bottom: -1,
                        height: 2,
                        borderRadius: 1,
                        bgcolor: 'text.primary',
                      }}
                    />
                  )}
                </Box>
              ))}
            </Stack>
            <Box sx={{ display: 'grid', height: 62, px: 1.5 }}>
              {TABS.map((tab, i) => (
                <Pop
                  key={tab}
                  show={beat === i}
                  from="up"
                  sx={{ gridArea: '1 / 1', display: 'grid', gap: 1.25, alignContent: 'center' }}
                >
                  {[0, 1].map((line) => (
                    <Stack key={line} direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                      {i === 1 && (
                        <Disc size={16} hue="info">
                          {' '}
                        </Disc>
                      )}
                      {i === 2 && (
                        <Mono sx={{ color: 'primary.main', fontSize: 11 }}>GC-1048{line}</Mono>
                      )}
                      <Line w={i === 0 ? 70 : 96} strong={i === 0} />
                      <Box sx={{ flex: 1 }} />
                      <Line w={i === 0 ? 120 : 48} />
                    </Stack>
                  ))}
                </Pop>
              ))}
            </Box>
          </Surface>
        </>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const AUDIENCE = [900, 900, 1500, 3000] as const;
const RESULTS: { key: string; value: number; color: 'success' | 'default' | 'error' }[] = [
  { key: 'added', value: 120, color: 'success' },
  { key: 'duplicates', value: 4, color: 'default' },
  { key: 'unresolved', value: 2, color: 'error' },
];

/** A CSV goes in; the page says how many users were added, repeated or not found. */
export const DiscountAudience: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={AUDIENCE}>
      {(beat) => (
        <Surface sx={{ width: 330, p: 2, display: 'grid', gap: 1.5 }}>
          <Sub>{t('gift-card.discount.audience-tab.add')}</Sub>

          <Stack
            sx={{
              height: 88,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 1,
              border: `1.5px dashed ${beat >= 1 ? tint(theme, 'primary', 0.6) : mist(theme, 0.32)}`,
              bgcolor: beat >= 1 ? tint(theme, 'primary', 0.06) : 'transparent',
              transition: 'background-color 300ms, border-color 300ms',
            }}
          >
            <Pop
              show={beat >= 1}
              from="down"
              sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 230 }}
            >
              <Disc size={34}>
                <FileSpreadsheet size={16} />
              </Disc>
              <Stack sx={{ flex: 1, minWidth: 0, gap: 0.75 }}>
                <Mono sx={{ fontSize: 11.5 }}>users.csv</Mono>
                <Fill value={beat >= 2 ? 1 : 0} h={4} />
              </Stack>
            </Pop>
          </Stack>

          <Stack direction="row" spacing={1}>
            {RESULTS.map((result, i) => (
              <Pop key={result.key} show={beat >= 3} delay={i * 0.07} sx={{ flex: 1, minWidth: 0 }}>
                <Stack
                  sx={{
                    p: 1,
                    gap: 0.25,
                    borderRadius: 1,
                    border: hairline(theme, 0.24),
                  }}
                >
                  <Sub
                    sx={{
                      fontSize: 18,
                      fontVariantNumeric: 'tabular-nums',
                      color: result.color === 'default' ? 'text.primary' : `${result.color}.main`,
                    }}
                  >
                    <Num value={beat >= 3 ? result.value : 0} duration={0.9} />
                  </Sub>
                  <Cap sx={{ fontSize: 10, whiteSpace: 'normal', lineHeight: 1.35 }}>
                    {t(`gift-card.discount.upload.${result.key}`)}
                  </Cap>
                </Stack>
              </Pop>
            ))}
          </Stack>

          <Pop show={beat >= 3} delay={0.3} sx={{ justifySelf: 'start' }}>
            <Label color="error" startIcon={<Download size={12} />}>
              {t('gift-card.discount.upload.download-unresolved')}
            </Label>
          </Pop>
        </Surface>
      )}
    </Scene>
  );
};
