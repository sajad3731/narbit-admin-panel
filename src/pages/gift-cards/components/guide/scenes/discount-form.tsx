import type { FC } from 'react';
import type { DiscountState } from '@/domains/gift-cards/utils/discount-rules';

import { m, useReducedMotion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { X, Lock, Check, Dices, Users, Upload, UserCheck, CalendarClock } from 'lucide-react';

import { Box, Chip, Stack, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import { DiscountStateChip } from '../../../discount-codes/components/discount-bits';
import {
  Btn,
  Cap,
  Pop,
  Sub,
  Tap,
  Disc,
  mist,
  Mono,
  Swap,
  tint,
  Field,
  Scene,
  Typed,
  SPRING,
  Surface,
  EASE_OUT,
  useDirSign,
} from '../kit';

// ----------------------------------------------------------------------

const FINAL_CODE = 'K7QM2XNA';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Rolls through random letters and settles on the code, like the real button. */
const Scramble: FC<{ run: boolean; idle: string }> = ({ run, idle }) => {
  const reduced = useReducedMotion();
  const [text, setText] = useState(idle);

  useEffect(() => {
    if (!run || reduced) {
      setText(run ? FINAL_CODE : idle);
      return undefined;
    }
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      const settled = Math.floor(tick / 2);
      setText(
        FINAL_CODE.split('')
          .map((char, i) =>
            i < settled ? char : ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
          )
          .join('')
      );
      if (settled >= FINAL_CODE.length) window.clearInterval(id);
    }, 45);
    return () => window.clearInterval(id);
  }, [run, idle, reduced]);

  return <>{text}</>;
};

const BASICS = [1000, 700, 500, 1300, 2400] as const;

/** The code is generated or typed once, then locked; the title is for admins. */
export const FormBasics: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={BASICS}>
      {(beat) => (
        <Surface sx={{ width: 330, p: 2.25, display: 'grid', gap: 2.25 }}>
          <Sub>{t('gift-card.discount.form.basics')}</Sub>

          <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
            <Field label={t('gift-card.discount.fields.code')} active={beat === 3} sx={{ flex: 1 }}>
              <Mono sx={{ flex: 1, fontSize: 14 }}>
                <Scramble run={beat >= 3} idle="" />
              </Mono>
              <Pop show={beat >= 4} from="scale" sx={{ display: 'grid', color: 'text.disabled' }}>
                <Lock size={14} />
              </Pop>
            </Field>
            <Btn
              variant="outlined"
              hue="inherit"
              pressed={beat === 2}
              sx={{ height: 36, px: 1.25 }}
            >
              <Dices size={16} />
              <Tap on={beat === 1 || beat === 2} press={beat === 2} />
            </Btn>
          </Stack>

          <Field label={t('gift-card.discount.fields.title')} active={beat === 4}>
            <Cap sx={{ color: 'text.primary', fontSize: 13 }}>
              <Typed text={t('gift-card.guide.sample.discount-title')} on={beat >= 4} />
            </Cap>
          </Field>

          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <Cap sx={{ flex: 1 }}>{t('gift-card.fields.status')}</Cap>
            <Chip
              size="small"
              variant="soft"
              color="success"
              label={t('gift-card.catalogue-status.ACTIVE')}
            />
          </Stack>
        </Surface>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const VALUE = [1900, 700, 500, 2600] as const;

/** The same percent taken off the whole order, or off the fee alone. */
export const FormValue: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const origin = theme.direction === 'rtl' ? '0% 50%' : '100% 50%';

  return (
    <Scene beats={VALUE}>
      {(beat) => {
        const feeOnly = beat >= 3;

        return (
          <Surface sx={{ width: 336, p: 2.25, display: 'grid', gap: 2 }}>
            <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
              <Field label={t('gift-card.discount.fields.percent')} sx={{ width: 108 }}>
                <Sub sx={{ fontSize: 15 }}>
                  <span dir="ltr">30%</span>
                </Sub>
              </Field>
              <Stack
                direction="row"
                sx={{
                  flex: 1,
                  p: 0.5,
                  height: 36,
                  position: 'relative',
                  borderRadius: 1,
                  bgcolor: mist(theme, 0.12),
                }}
              >
                {(['TOTAL', 'FEE'] as const).map((target) => {
                  const selected = feeOnly === (target === 'FEE');

                  return (
                    <Box
                      key={target}
                      sx={{
                        flex: 1,
                        position: 'relative',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12,
                        fontWeight: 700,
                        color: selected ? 'text.primary' : 'text.secondary',
                        transition: 'color 250ms',
                      }}
                    >
                      {selected && (
                        <Box
                          component={m.span}
                          layoutId="guide-scene-target"
                          transition={SPRING}
                          sx={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 0.75,
                            bgcolor: 'background.paper',
                            boxShadow: theme.vars.customShadows.z1,
                          }}
                        />
                      )}
                      <Box component="span" sx={{ position: 'relative' }}>
                        {t(`gift-card.discount.target.${target}`)}
                      </Box>
                      {target === 'FEE' && <Tap on={beat === 1 || beat === 2} press={beat === 2} />}
                    </Box>
                  );
                })}
              </Stack>
            </Stack>

            {/* The order's total: card prices, then the fee at the far end. */}
            <Box sx={{ display: 'grid', gap: 0.75 }}>
              <Stack direction="row" sx={{ height: 34, gap: '3px' }}>
                <Box
                  sx={{
                    flex: 8,
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 0.75,
                    // Tinted while it is part of what the percent is taken from.
                    bgcolor: feeOnly ? mist(theme, 0.2) : tint(theme, 'primary', 0.16),
                    transition: 'background-color 300ms',
                  }}
                >
                  <m.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: feeOnly ? 0 : 1 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      insetInlineStart: '87.5%',
                      transformOrigin: origin,
                      background: tint(theme, 'primary', 0.72),
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    flex: 2,
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 0.75,
                    bgcolor: tint(theme, 'primary', 0.16),
                  }}
                >
                  <m.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: feeOnly ? 0.3 : 1 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      transformOrigin: origin,
                      background: tint(theme, 'primary', 0.72),
                    }}
                  />
                </Box>
              </Stack>
              <Stack direction="row" sx={{ gap: '3px' }}>
                <Cap sx={{ flex: 8, fontSize: 10.5 }}>{t('gift-card.fields.subtotal')}</Cap>
                <Cap sx={{ flex: 2, fontSize: 10.5 }}>{t('gift-card.fields.fee')}</Cap>
              </Stack>
            </Box>

            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: 0.5,
                  bgcolor: tint(theme, 'primary', 0.72),
                }}
              />
              <Swap
                on={feeOnly}
                sx={{ flex: 1, justifyItems: 'start' }}
                a={
                  <Sub sx={{ fontSize: 12 }}>
                    {t('gift-card.discount.value.TOTAL', { percent: 30 })}
                  </Sub>
                }
                b={
                  <Sub sx={{ fontSize: 12 }}>
                    {t('gift-card.discount.value.FEE', { percent: 30 })}
                  </Sub>
                }
              />
              <Label>{t('gift-card.discount.cap', { amount: '500,000' })}</Label>
            </Stack>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const WINDOW = [1500, 1900, 1900] as const;
const WINDOW_STATE: DiscountState[] = ['SCHEDULED', 'ACTIVE', 'EXPIRED'];
const TRACK = 288;
const NOW_AT = [34, 144, 254];
const START_AT = 82;
const END_AT = 206;

/** Before the start the code waits, between the dates it works, after expiry it stops. */
export const FormWindow: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const sign = useDirSign();

  return (
    <Scene beats={WINDOW} rest={1}>
      {(beat) => (
        <Surface sx={{ width: 336, p: 2.25, display: 'grid', gap: 2 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <Sub sx={{ flex: 1 }}>{t('gift-card.discount.form.availability')}</Sub>
            <Box sx={{ display: 'grid', justifyItems: 'end' }}>
              {WINDOW_STATE.map((state, i) => (
                <Pop key={state} show={beat === i} from="scale" sx={{ gridArea: '1 / 1' }}>
                  <DiscountStateChip state={state} />
                </Pop>
              ))}
            </Box>
          </Stack>

          <Box sx={{ position: 'relative', width: TRACK, height: 64, mx: 'auto' }}>
            <Box
              sx={{
                position: 'absolute',
                top: 30,
                insetInline: 0,
                height: 4,
                borderRadius: 2,
                bgcolor: mist(theme, 0.24),
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 30,
                height: 4,
                borderRadius: 2,
                insetInlineStart: START_AT,
                width: END_AT - START_AT,
                bgcolor: beat === 1 ? 'primary.main' : tint(theme, 'primary', 0.4),
                transition: 'background-color 300ms',
              }}
            />
            {[
              { at: START_AT, label: t('gift-card.discount.fields.started-at') },
              { at: END_AT, label: t('gift-card.discount.fields.expires-at') },
            ].map((mark) => (
              <Stack
                key={mark.at}
                sx={{
                  position: 'absolute',
                  top: 0,
                  width: 80,
                  insetInlineStart: mark.at - 40,
                  alignItems: 'center',
                  gap: 0.5,
                  color: 'text.secondary',
                }}
              >
                <CalendarClock size={14} />
                <Box sx={{ width: 2, height: 18, borderRadius: 1, bgcolor: 'primary.main' }} />
                <Cap sx={{ mt: 0.5, fontSize: 10.5 }}>{mark.label}</Cap>
              </Stack>
            ))}
            <Box
              component={m.div}
              initial={{ x: NOW_AT[0] * sign }}
              animate={{ x: NOW_AT[beat] * sign }}
              transition={{ duration: 1, ease: EASE_OUT }}
              sx={{
                position: 'absolute',
                top: 24,
                insetInlineStart: -8,
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                border: `4px solid ${theme.vars.palette.text.primary}`,
                boxShadow: theme.vars.customShadows.z4,
              }}
            />
          </Box>

          <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
            <Label>{t('gift-card.discount.summary.per-user', { count: 1 })}</Label>
            <Label>{t('gift-card.discount.summary.users', { count: 100 })}</Label>
            <Label color="info">{t('gift-card.discount.summary.first-order')}</Label>
          </Stack>
        </Surface>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const CONDITIONS = [700, 800, 800, 1300, 2600] as const;
const SAMPLE_ORDERS = [
  { name: 'Steam · US', ok: true },
  { name: 'Netflix · US', ok: false },
];

/** Conditions on the user, then platform AND region on the order. */
export const FormConditions: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={CONDITIONS}>
      {(beat) => (
        <>
          <Surface sx={{ width: 340, p: 1.75, display: 'grid', gap: 1.25 }}>
            <Sub>{t('gift-card.discount.form.conditions')}</Sub>
            <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap', minHeight: 24 }}>
              <Pop show={beat >= 1} from="scale">
                <Chip
                  size="small"
                  variant="soft"
                  color="info"
                  label={t('gift-card.discount.action.KYC_LEVEL_TWO_APPROVED')}
                />
              </Pop>
              <Pop show={beat >= 2} from="scale">
                <Chip
                  size="small"
                  variant="soft"
                  color="info"
                  label={t('gift-card.discount.action.DEPOSITED')}
                />
              </Pop>
            </Stack>
          </Surface>

          <Surface sx={{ width: 340, p: 1.75, display: 'grid', gap: 1.25 }}>
            <Sub>{t('gift-card.discount.form.scope')}</Sub>
            <Stack direction="row" sx={{ gap: 1.5 }}>
              <Stack sx={{ flex: 1, gap: 0.75 }}>
                <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.discount.fields.brands')}</Cap>
                <Stack direction="row" sx={{ gap: 0.5 }}>
                  <Chip size="small" variant="outlined" label="Steam" />
                  <Chip size="small" variant="outlined" label="PSN" />
                </Stack>
              </Stack>
              <Stack sx={{ flex: 1, gap: 0.75 }}>
                <Cap sx={{ fontSize: 10.5 }}>{t('gift-card.discount.fields.countries')}</Cap>
                <Stack direction="row" sx={{ gap: 0.5 }}>
                  <Chip size="small" variant="outlined" label="US" />
                  <Chip size="small" variant="outlined" label="TR" />
                </Stack>
              </Stack>
            </Stack>

            <Stack direction="row" sx={{ gap: 1 }}>
              {SAMPLE_ORDERS.map((order, i) => (
                <Pop
                  key={order.name}
                  show={beat >= 3}
                  delay={i * 0.25}
                  sx={{
                    flex: 1,
                    px: 1,
                    height: 34,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    borderRadius: 1,
                    border: `1px solid ${tint(theme, order.ok ? 'success' : 'error', 0.4)}`,
                    bgcolor: tint(theme, order.ok ? 'success' : 'error', 0.06),
                  }}
                >
                  <Disc size={18} hue={order.ok ? 'success' : 'error'}>
                    {order.ok ? <Check size={11} /> : <X size={11} />}
                  </Disc>
                  <Cap sx={{ color: 'text.primary', fontSize: 11 }}>
                    <span dir="ltr">{order.name}</span>
                  </Cap>
                </Pop>
              ))}
            </Stack>
          </Surface>
        </>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const AUDIENCE = [1000, 700, 500, 900, 500, 2400] as const;

/** Choosing "specific users", saving, then the list is uploaded on the code's page. */
export const FormAudience: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={AUDIENCE}>
      {(beat) => {
        const specific = beat >= 2;
        const saved = beat >= 5;

        return (
          <>
            <Stack direction="row" spacing={1.5}>
              {(['ALL', 'SPECIFIC'] as const).map((audience) => {
                const selected = specific === (audience === 'SPECIFIC');
                const Icon = audience === 'ALL' ? Users : UserCheck;

                return (
                  <Surface
                    key={audience}
                    sx={{
                      position: 'relative',
                      width: 160,
                      p: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      borderColor: selected ? 'primary.main' : mist(theme, 0.16),
                      transition: 'border-color 250ms',
                    }}
                  >
                    <Disc
                      size={30}
                      hue={selected ? 'primary' : 'info'}
                      sx={{ opacity: selected ? 1 : 0.5 }}
                    >
                      <Icon size={15} />
                    </Disc>
                    <Sub sx={{ fontSize: 12 }}>{t(`gift-card.discount.audience.${audience}`)}</Sub>
                    {audience === 'SPECIFIC' && (
                      <Tap on={beat === 1 || beat === 2} press={beat === 2} />
                    )}
                  </Surface>
                );
              })}
            </Stack>

            <Surface sx={{ width: 332, p: 1.75, display: 'grid', gap: 1 }}>
              <Sub>{t('gift-card.discount.summary.title')}</Sub>
              {[
                {
                  label: t('gift-card.discount.fields.value'),
                  value: t('gift-card.discount.value.FEE', { percent: 30 }),
                },
                {
                  label: t('gift-card.discount.fields.usage'),
                  value: t('gift-card.discount.summary.per-user', { count: 1 }),
                },
              ].map((row) => (
                <Stack
                  key={row.label}
                  direction="row"
                  sx={{ justifyContent: 'space-between', gap: 1 }}
                >
                  <Cap>{row.label}</Cap>
                  <Cap sx={{ color: 'text.primary' }}>{row.value}</Cap>
                </Stack>
              ))}
              <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                <Cap>{t('gift-card.discount.fields.audience')}</Cap>
                <Swap
                  on={specific}
                  sx={{ justifyItems: 'end' }}
                  a={
                    <Cap sx={{ color: 'text.primary' }}>{t('gift-card.discount.audience.ALL')}</Cap>
                  }
                  b={
                    <Cap sx={{ color: 'primary.main', fontWeight: 700 }}>
                      {t('gift-card.discount.audience.SPECIFIC')}
                    </Cap>
                  }
                />
              </Stack>
              <Stack direction="row" sx={{ mt: 0.5, alignItems: 'center', gap: 1 }}>
                <Pop show={saved} from="start" sx={{ flex: 1, minWidth: 0 }}>
                  <Label color="info" startIcon={<Upload size={12} />}>
                    {t('gift-card.discount.tabs.audience')} · CSV
                  </Label>
                </Pop>
                <Btn hue={saved ? 'success' : 'primary'} pressed={beat === 4}>
                  <Swap
                    on={saved}
                    a={t('gift-card.discount.form.submit-create')}
                    b={
                      <>
                        <Check size={14} />
                        &nbsp;{t('gift-card.actions.save')}
                      </>
                    }
                  />
                  <Tap on={beat === 3 || beat === 4} press={beat === 4} />
                </Btn>
              </Stack>
            </Surface>
          </>
        );
      }}
    </Scene>
  );
};
