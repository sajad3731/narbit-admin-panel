import type { FC } from 'react';

import { m } from 'framer-motion';
import { Eye, Hand, Plus, Check, Undo2, Trash2, EyeOff } from 'lucide-react';

import { Box, Chip, Stack, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';
import { REVEAL_VISIBLE_SECONDS } from '@/domains/gift-cards/constants';

import { Label } from '@/components/label';

import {
  Btn,
  Cap,
  Num,
  Pop,
  Sub,
  Tap,
  Disc,
  Fill,
  Line,
  Mono,
  Swap,
  tint,
  Field,
  Scene,
  Typed,
  SPRING,
  Surface,
  hairline,
  EASE_OUT,
} from '../kit';

// ----------------------------------------------------------------------

const ORDER_NO = 'GC-10481';
const CODES = ['XK7F-29QM-T4LD', 'M3RA-88ZP-Q1VC', 'B6YN-40HW-7F2K'];

const Title: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Sub sx={{ flex: 1, fontSize: 15 }}>
      {t('gift-card.order.title', { number: '' })}
      <Mono sx={{ fontSize: 14 }}>{ORDER_NO}</Mono>
    </Sub>
  );
};

// ----------------------------------------------------------------------

const CLAIM = [1100, 700, 600, 2400] as const;

/** Claiming puts the order in the operator's name and opens the form. */
export const OrderClaim: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={CLAIM}>
      {(beat) => {
        const claimed = beat >= 3;

        return (
          <Surface sx={{ width: 340, p: 2, display: 'grid', gap: 1.5 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Title />
              <Swap
                on={claimed}
                sx={{ justifyItems: 'end' }}
                a={
                  <Chip
                    size="small"
                    variant="soft"
                    color="warning"
                    label={t('gift-card.status.PENDING')}
                  />
                }
                b={
                  <Chip
                    size="small"
                    variant="soft"
                    color="info"
                    label={t('gift-card.status.IN_PROGRESS')}
                  />
                }
              />
            </Stack>

            <Box sx={{ display: 'grid' }}>
              <Pop show={!claimed} from="fade" sx={{ gridArea: '1 / 1' }}>
                <Stack
                  direction="row"
                  sx={{
                    p: 1.5,
                    gap: 1.25,
                    height: 96,
                    alignItems: 'center',
                    borderRadius: 1,
                    color: 'warning.main',
                    border: `1px solid ${tint(theme, 'warning', 0.4)}`,
                    bgcolor: tint(theme, 'warning', 0.06),
                  }}
                >
                  <Hand size={20} />
                  <Sub sx={{ flex: 1, color: 'text.primary', fontSize: 12, whiteSpace: 'normal' }}>
                    {t('gift-card.order.claim-hint-title')}
                  </Sub>
                  <Btn pressed={beat === 2}>
                    {t('gift-card.actions.claim')}
                    <Tap on={beat === 1 || beat === 2} press={beat === 2} />
                  </Btn>
                </Stack>
              </Pop>
              <Pop show={claimed} from="up" delay={0.1} sx={{ gridArea: '1 / 1' }}>
                <Stack sx={{ height: 96, gap: 1.25, justifyContent: 'center' }}>
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                    <Disc size={26} hue="info">
                      <Check size={14} />
                    </Disc>
                    <Sub sx={{ flex: 1 }}>{t('gift-card.complete.title')}</Sub>
                    <Label color="info">
                      {t('gift-card.fields.assigned-admin')}: {t('gift-card.queue.you')}
                    </Label>
                  </Stack>
                  <Field>
                    <Line w={120} />
                  </Field>
                </Stack>
              </Pop>
            </Box>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const CodeField: FC<{ index: number; code: string; typing: boolean; done: boolean }> = ({
  index,
  code,
  typing,
  done,
}) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
    <Cap sx={{ width: 12, textAlign: 'center' }}>{index + 1}</Cap>
    <Field active={typing && !done} sx={{ flex: 1 }}>
      <Mono>
        <Typed text={code} on={typing} ltr caret={!done} />
      </Mono>
    </Field>
    <Pop show={done} from="scale" sx={{ display: 'grid', color: 'success.main' }}>
      <Check size={16} />
    </Pop>
  </Stack>
);

const COMPLETE = [700, 1100, 1100, 1100, 700, 500, 2200] as const;

/** One code per card, then the order is delivered. */
export const OrderComplete: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={COMPLETE}>
      {(beat) => {
        const filled = Math.max(0, Math.min(3, beat - 1));
        const sent = beat >= 6;

        return (
          <Surface sx={{ width: 340, p: 2, display: 'grid', gap: 1.5 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Sub sx={{ flex: 1 }}>{t('gift-card.complete.title')}</Sub>
              <Cap>{t('gift-card.complete.progress', { filled, quantity: 3 })}</Cap>
            </Stack>
            <Fill value={filled / 3} h={4} />
            {CODES.map((code, i) => (
              <CodeField key={code} index={i} code={code} typing={beat > i} done={beat > i + 1} />
            ))}
            <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
              <Btn hue={sent ? 'success' : 'primary'} dim={beat < 4} pressed={beat === 5}>
                <Swap
                  on={sent}
                  a={t('gift-card.actions.complete')}
                  b={
                    <>
                      <Check size={14} />
                      &nbsp;{t('gift-card.status.COMPLETED')}
                    </>
                  }
                />
                <Tap on={beat === 4 || beat === 5} press={beat === 5} />
              </Btn>
            </Stack>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const PARTIAL = [1000, 700, 500, 2800] as const;

/** Dropping the row without a code delivers the rest and refunds that card. */
export const OrderPartial: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={PARTIAL}>
      {(beat) => {
        const removed = beat >= 3;

        return (
          <Surface sx={{ width: 340, p: 2, display: 'grid', gap: 1.5 }}>
            {CODES.map((code, i) => {
              const last = i === 2;

              return (
                <Box
                  key={code}
                  component={m.div}
                  initial={false}
                  animate={{ opacity: last && removed ? 0.28 : 1 }}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <Cap sx={{ width: 12, textAlign: 'center' }}>{i + 1}</Cap>
                  <Field sx={{ flex: 1 }}>
                    {last ? <Line w={92} sx={{ opacity: removed ? 0 : 1 }} /> : <Mono>{code}</Mono>}
                  </Field>
                  <Box
                    sx={{
                      position: 'relative',
                      display: 'grid',
                      color: last ? 'error.main' : 'text.disabled',
                    }}
                  >
                    <Trash2 size={16} />
                    {last && <Tap on={beat === 1 || beat === 2} press={beat === 2} />}
                  </Box>
                </Box>
              );
            })}

            <Pop
              show={removed}
              sx={{
                p: 1.25,
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                borderRadius: 1,
                bgcolor: tint(theme, 'warning', 0.1),
              }}
            >
              <Label color="success">
                {t('gift-card.fields.delivered')}: <Num value={removed ? 2 : 3} duration={0.3} />
              </Label>
              <Label color="warning" startIcon={<Undo2 size={12} />}>
                {t('gift-card.fields.refunded')}: <Num value={removed ? 1 : 0} duration={0.3} />
              </Label>
            </Pop>

            <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
              <Btn hue={removed ? 'warning' : 'primary'} dim={!removed}>
                <Swap
                  on={removed}
                  sx={{ justifyItems: 'end' }}
                  a={t('gift-card.actions.complete')}
                  b={t('gift-card.complete.submit-partial', { delivered: 2, quantity: 3 })}
                />
              </Btn>
            </Stack>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const EXIT = [1000, 700, 500, 1700, 2400] as const;

/** Rejecting asks for a reason, then the whole amount goes back to the user. */
export const OrderExit: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Scene beats={EXIT}>
      {(beat) => (
        <>
          <Stack direction="row" spacing={1}>
            <Btn variant="outlined" hue="inherit">
              {t('gift-card.actions.release')}
            </Btn>
            <Btn variant="soft" hue="error" pressed={beat === 2}>
              {t('gift-card.actions.reject')}
              <Tap on={beat === 1 || beat === 2} press={beat === 2} />
            </Btn>
          </Stack>

          <Box sx={{ display: 'grid', width: 320 }}>
            <Pop show={beat === 3} from="scale" sx={{ gridArea: '1 / 1' }}>
              <Surface sx={{ p: 2, height: 150, display: 'grid', gap: 1.5, alignContent: 'start' }}>
                <Sub>{t('gift-card.order.reject-title')}</Sub>
                <Field active label={t('gift-card.order.force-release-label')} sx={{ height: 52 }}>
                  <Cap sx={{ color: 'text.primary' }}>
                    <Typed text={t('gift-card.guide.sample.reject-reason')} on={beat === 3} />
                  </Cap>
                </Field>
                <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                  <Btn hue="error">{t('gift-card.actions.reject')}</Btn>
                </Stack>
              </Surface>
            </Pop>
            <Pop show={beat >= 4} from="up" sx={{ gridArea: '1 / 1' }}>
              <Surface
                sx={{ p: 2, height: 150, display: 'grid', gap: 1.5, alignContent: 'center' }}
              >
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                  <Title />
                  <Chip
                    size="small"
                    variant="soft"
                    color="error"
                    label={t('gift-card.status.REJECTED')}
                  />
                </Stack>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25 }}>
                  <Disc hue="success" size={34}>
                    <Undo2 size={16} />
                  </Disc>
                  <Stack sx={{ flex: 1, minWidth: 0 }}>
                    <Cap>{t('gift-card.fields.refunded-to-user')}</Cap>
                    <Sub sx={{ fontSize: 16, fontVariantNumeric: 'tabular-nums' }}>
                      <Num value={beat >= 4 ? 100 : 0} format={(v) => `${v}%`} duration={1.1} />
                    </Sub>
                  </Stack>
                </Stack>
                <Fill value={beat >= 4 ? 1 : 0} hue="success" />
              </Surface>
            </Pop>
          </Box>
        </>
      )}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const CODES_BEATS = [1000, 700, 400, 3000, 1100] as const;
const RING = 2 * Math.PI * 8;

/** A delivered code stays masked until it is revealed, on the record, for a minute. */
export const OrderCodes: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={CODES_BEATS} rest={3}>
      {(beat) => {
        const open = beat === 3;

        return (
          <Surface sx={{ width: 340, p: 2, display: 'grid', gap: 1.25 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Sub sx={{ flex: 1 }}>{t('gift-card.codes.title')}</Sub>
              <Cap>{t('gift-card.codes.live', { live: 1, total: 2 })}</Cap>
            </Stack>

            <Stack
              direction="row"
              sx={{
                p: 1.25,
                gap: 1,
                alignItems: 'center',
                borderRadius: 1,
                border: open ? `1px solid ${tint(theme, 'primary', 0.5)}` : hairline(theme, 0.24),
                bgcolor: open ? tint(theme, 'primary', 0.06) : 'transparent',
                transition: 'background-color 300ms, border-color 300ms',
              }}
            >
              <Swap
                on={open}
                sx={{ flex: 1, justifyItems: 'start' }}
                a={<Mono sx={{ color: 'text.secondary' }}>•••• •••• T4LD</Mono>}
                b={<Mono>{CODES[0]}</Mono>}
              />
              <Pop
                show={open}
                from="scale"
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20">
                  <circle
                    cx="10"
                    cy="10"
                    r="8"
                    fill="none"
                    strokeWidth="2.5"
                    stroke={tint(theme, 'primary', 0.2)}
                  />
                  <m.circle
                    cx="10"
                    cy="10"
                    r="8"
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    stroke={theme.vars.palette.primary.main}
                    strokeDasharray={RING}
                    initial={{ strokeDashoffset: 0 }}
                    animate={{ strokeDashoffset: open ? RING * 0.05 : 0 }}
                    transition={{ duration: open ? 3 : 0, ease: 'linear' }}
                    style={{ rotate: -90, transformOrigin: '10px 10px' }}
                  />
                </svg>
                <Cap sx={{ width: 16, fontVariantNumeric: 'tabular-nums' }}>
                  <Num
                    value={open ? REVEAL_VISIBLE_SECONDS - 3 : REVEAL_VISIBLE_SECONDS}
                    duration={open ? 3 : 0}
                  />
                </Cap>
              </Pop>
              <Box sx={{ position: 'relative', display: 'grid', color: 'text.secondary' }}>
                {open ? <EyeOff size={16} /> : <Eye size={16} />}
                <Tap on={beat === 1 || beat === 2} press={beat === 2} />
              </Box>
            </Stack>

            <Stack
              direction="row"
              sx={{
                p: 1.25,
                gap: 1,
                alignItems: 'center',
                borderRadius: 1,
                border: hairline(theme, 0.24),
              }}
            >
              <Mono sx={{ flex: 1, color: 'text.disabled', textDecoration: 'line-through' }}>
                •••• •••• Q1VC
              </Mono>
              <Label color="error">{t('gift-card.codes.voided')}</Label>
            </Stack>

            <Stack
              direction="row"
              sx={{
                height: 36,
                gap: 0.75,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 1,
                color: 'text.secondary',
                border: `1px dashed ${theme.vars.palette.divider}`,
              }}
            >
              <Plus size={14} />
              <Cap>{t('gift-card.codes.add')}</Cap>
            </Stack>
          </Surface>
        );
      }}
    </Scene>
  );
};

// ----------------------------------------------------------------------

const RECORD = [500, 600, 600, 600, 2600] as const;
const EVENTS = ['CREATED', 'CLAIMED', 'CODE_ADDED', 'COMPLETED'] as const;
const MONEY: { key: string; value: number; minus?: boolean }[] = [
  { key: 'subtotal', value: 4850 },
  { key: 'fee', value: 121 },
  { key: 'tax', value: 12 },
  { key: 'applied-discount', value: 36, minus: true },
];

/** Every action is logged, and the amounts add up to what was settled. */
export const OrderRecord: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <Scene beats={RECORD}>
      {(beat) => (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'stretch' }}>
          <Surface sx={{ width: 164, p: 1.75, display: 'grid', gap: 0, alignContent: 'start' }}>
            <Sub sx={{ mb: 1.25 }}>{t('gift-card.order.timeline')}</Sub>
            {EVENTS.map((event, i) => (
              <Stack key={event} direction="row" sx={{ gap: 1, height: 38 }}>
                <Stack sx={{ alignItems: 'center', width: 10 }}>
                  <Box
                    component={m.span}
                    initial={{ scale: 0 }}
                    animate={{ scale: beat >= i ? 1 : 0 }}
                    transition={SPRING}
                    sx={{
                      mt: '3px',
                      width: 10,
                      height: 10,
                      flexShrink: 0,
                      borderRadius: '50%',
                      bgcolor: i === EVENTS.length - 1 ? 'success.main' : 'primary.main',
                    }}
                  />
                  {i < EVENTS.length - 1 && (
                    <Box
                      component={m.span}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: beat > i ? 1 : 0 }}
                      transition={{ duration: 0.4, ease: EASE_OUT }}
                      sx={{
                        flex: 1,
                        width: 2,
                        transformOrigin: 'top',
                        bgcolor: tint(theme, 'primary', 0.32),
                      }}
                    />
                  )}
                </Stack>
                <Pop show={beat >= i} from="start">
                  <Cap sx={{ color: 'text.primary', fontSize: 11 }}>
                    {t(`gift-card.event.${event}`)}
                  </Cap>
                </Pop>
              </Stack>
            ))}
          </Surface>

          <Surface sx={{ width: 176, p: 1.75, display: 'grid', gap: 1, alignContent: 'start' }}>
            <Sub sx={{ mb: 0.25 }}>{t('gift-card.order.money')}</Sub>
            {MONEY.map((row, i) => (
              <Pop key={row.key} show={beat >= i} from="fade">
                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                  <Cap sx={{ fontSize: 11 }}>{t(`gift-card.fields.${row.key}`)}</Cap>
                  <Cap
                    sx={{
                      fontSize: 11,
                      fontVariantNumeric: 'tabular-nums',
                      color: row.minus ? 'success.main' : 'text.primary',
                    }}
                  >
                    <span dir="ltr">
                      {row.minus ? '−' : ''}
                      {row.value.toLocaleString('en-US')}
                    </span>
                  </Cap>
                </Stack>
              </Pop>
            ))}
            <Box sx={{ borderTop: `1px dashed ${theme.vars.palette.divider}`, pt: 1, mt: 0.25 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                <Sub sx={{ fontSize: 12 }}>{t('gift-card.fields.settled')}</Sub>
                <Sub sx={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
                  <Num
                    value={beat >= 4 ? 4947 : 0}
                    format={(v) => v.toLocaleString('en-US')}
                    duration={1}
                  />
                </Sub>
              </Stack>
            </Box>
          </Surface>
        </Stack>
      )}
    </Scene>
  );
};
