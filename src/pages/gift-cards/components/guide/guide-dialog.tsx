import type { FC, KeyboardEvent } from 'react';
import type { GuideId } from './types';

import { useState, useEffect } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { m, MotionConfig, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Play, Check, Pause, ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react';

import {
  Box,
  List,
  Stack,
  Button,
  Tooltip,
  useTheme,
  IconButton,
  Typography,
  DialogContent,
  DialogActions,
  ListItemButton,
  LinearProgress,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';

import { GUIDES } from './guides';
import { Fit, Swap, SPRING, EASE_OUT, PlaybackContext } from './kit';

// ----------------------------------------------------------------------

const textVariants = {
  enter: (direction: number) => ({ opacity: 0, y: 12 * direction }),
  center: { opacity: 1, y: 0, transition: { staggerChildren: 0.045 } },
  exit: (direction: number) => ({ opacity: 0, y: -8 * direction, transition: { duration: 0.12 } }),
};

const lineVariants = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0, transition: SPRING },
};

type Props = {
  guide: GuideId;
  open: boolean;
  onClose: () => void;
  /** Step to open on, e.g. the amounts page opens the catalogue guide on "amount". */
  initialStep?: string;
};

/**
 * A step-by-step walkthrough of one gift card screen: a moving picture, a
 * title, what the step is for, and the numbered things an admin can do there.
 */
const GuideDialog: FC<Props> = ({ guide, open, onClose, initialStep }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const rtl = theme.direction === 'rtl';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const reduced = useReducedMotion();
  const steps = GUIDES[guide];
  const startIndex = Math.max(
    0,
    steps.findIndex((s) => s.key === initialStep)
  );
  const [[index, direction], setPage] = useState<[number, number]>([startIndex, 1]);
  const [paused, setPaused] = useState(false);

  // Every opening starts over, on the step the page asked for.
  useEffect(() => {
    if (!open) return;
    setPaused(false);
    setPage([startIndex, 1]);
  }, [open, startIndex]);

  const step = steps[index];
  const isLast = index === steps.length - 1;
  const titleId = `gift-card-guide-${guide}-title`;
  const base = `gift-card.guide.${guide}`;
  const Forward = rtl ? ArrowLeft : ArrowRight;

  const go = (next: number) => {
    if (next < 0 || next >= steps.length || next === index) return;
    setPage([next, next > index ? 1 : -1]);
  };

  // Arrow keys follow the reading direction: "forward" is left in Persian.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(index + (rtl ? -1 : 1));
    if (event.key === 'ArrowLeft') go(index + (rtl ? 1 : -1));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      fullScreen={isMobile}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      slotProps={{ paper: { sx: { height: { md: 'min(720px, calc(100% - 64px))' } } } }}
    >
      <MotionConfig reducedMotion="user">
        {isMobile && (
          <LinearProgress
            variant="determinate"
            value={((index + 1) / steps.length) * 100}
            aria-hidden
          />
        )}

        <DialogContent sx={{ p: 0, display: 'flex', minHeight: 0 }}>
          {!isMobile && (
            <Box
              component="nav"
              aria-label={t('gift-card.guide.steps')}
              sx={{
                width: 280,
                flexShrink: 0,
                p: 3,
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                borderInlineEnd: 1,
                borderColor: 'divider',
                bgcolor: 'background.neutral',
              }}
            >
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                {t('gift-card.guide.label')}
              </Typography>
              <Typography variant="h5" component="p" sx={{ mt: 0.5, mb: 3, textWrap: 'balance' }}>
                {t(`${base}.heading`)}
              </Typography>
              <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
                {steps.map((item, i) => {
                  const selected = i === index;
                  const Icon = item.icon;

                  return (
                    <ListItemButton
                      key={item.key}
                      aria-current={selected ? 'step' : undefined}
                      onClick={() => go(i)}
                      sx={{
                        gap: 1.5,
                        py: 1.25,
                        borderRadius: 1,
                        position: 'relative',
                        color: selected
                          ? 'text.primary'
                          : i < index
                            ? 'success.main'
                            : 'text.secondary',
                        transition: theme.transitions.create('color', { duration: 200 }),
                      }}
                    >
                      {selected && (
                        <Box
                          component={m.span}
                          layoutId={`guide-nav-${guide}`}
                          transition={SPRING}
                          sx={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 1,
                            bgcolor: 'background.paper',
                            boxShadow: theme.vars.customShadows.z1,
                          }}
                        />
                      )}
                      <Swap
                        on={i < index}
                        a={<Icon size={18} aria-hidden />}
                        b={<CircleCheck size={18} aria-hidden />}
                        sx={{ position: 'relative' }}
                      />
                      <Typography
                        variant="subtitle2"
                        component="span"
                        sx={{ position: 'relative', color: 'inherit' }}
                      >
                        {t(`${base}.${item.key}.nav`)}
                      </Typography>
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          )}

          {/* Desktop: text beside a tall picture panel. Phones: picture on top. */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row-reverse' },
              overflowY: { xs: 'auto', md: 'hidden' },
              overscrollBehavior: 'contain',
            }}
          >
            <Box
              sx={{
                position: 'relative',
                flexShrink: 0,
                width: { md: 440 },
                height: { xs: 248, md: 'auto' },
                display: 'flex',
                overflow: 'hidden',
                bgcolor: 'background.neutral',
                borderBottom: { xs: 1, md: 0 },
                borderInlineStart: { md: 1 },
                borderColor: 'divider',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  backgroundSize: '18px 18px',
                  backgroundImage: `radial-gradient(${varAlpha(theme.vars.palette.grey['500Channel'], 0.28)} 1px, transparent 1px)`,
                  maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 78%)',
                },
              }}
            >
              {/* A picture of the screen, not the screen: nothing in it takes focus. */}
              <Box
                inert
                aria-hidden
                sx={{ flex: 1, minWidth: 0, display: 'flex', p: { xs: 1, md: 2 } }}
              >
                <PlaybackContext.Provider value={paused}>
                  <Fit>
                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={step.key}
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                      >
                        <step.Scene />
                      </m.div>
                    </AnimatePresence>
                  </Fit>
                </PlaybackContext.Provider>
              </Box>

              {!reduced && (
                <Tooltip title={t(`gift-card.guide.${paused ? 'play' : 'pause'}`)}>
                  <IconButton
                    size="small"
                    aria-label={t(`gift-card.guide.${paused ? 'play' : 'pause'}`)}
                    onClick={() => setPaused((value) => !value)}
                    sx={{
                      position: 'absolute',
                      bottom: 12,
                      insetInlineEnd: 12,
                      // A full touch target on phones, a quiet corner control on desktop.
                      width: { xs: 44, md: 32 },
                      height: { xs: 44, md: 32 },
                      color: 'text.secondary',
                      bgcolor: 'background.paper',
                      boxShadow: theme.vars.customShadows.z1,
                      '&:hover': { bgcolor: 'background.paper', color: 'text.primary' },
                    }}
                  >
                    {paused ? <Play size={16} /> : <Pause size={16} />}
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                px: { xs: 2.5, md: 4 },
                py: { xs: 3, md: 5 },
                overflowY: { md: 'auto' },
                overscrollBehavior: 'contain',
              }}
              aria-live="polite"
            >
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <m.div
                  key={step.key}
                  custom={direction}
                  variants={textVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <m.div variants={lineVariants}>
                    <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
                      {t('gift-card.guide.step-of', { n: index + 1, total: steps.length })}
                    </Typography>
                  </m.div>
                  <m.div variants={lineVariants}>
                    <Typography
                      id={titleId}
                      variant="h5"
                      component="h2"
                      sx={{ mt: 0.5, mb: 1, textWrap: 'balance' }}
                    >
                      {t(`${base}.${step.key}.title`)}
                    </Typography>
                  </m.div>
                  <m.div variants={lineVariants}>
                    <Typography
                      variant="body1"
                      sx={{ color: 'text.secondary', mb: 3, maxWidth: 560, textWrap: 'pretty' }}
                    >
                      {t(`${base}.${step.key}.intro`)}
                    </Typography>
                  </m.div>

                  <Box
                    component="ol"
                    sx={{
                      m: 0,
                      p: 0,
                      listStyle: 'none',
                      display: 'grid',
                      gap: 1.75,
                      maxWidth: 560,
                    }}
                  >
                    {Array.from({ length: step.points }, (_, i) => (
                      <Stack
                        key={i}
                        component={m.li}
                        variants={lineVariants}
                        direction="row"
                        spacing={1.5}
                      >
                        <Box
                          aria-hidden
                          className="ss02"
                          sx={{
                            width: 22,
                            height: 22,
                            flexShrink: 0,
                            display: 'grid',
                            placeItems: 'center',
                            borderRadius: '50%',
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'primary.main',
                            bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.12),
                          }}
                        >
                          {i + 1}
                        </Box>
                        <Typography variant="body2" sx={{ pt: '1px', textWrap: 'pretty' }}>
                          {t(`${base}.${step.key}.p${i + 1}`)}
                        </Typography>
                      </Stack>
                    ))}
                  </Box>
                </m.div>
              </AnimatePresence>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ borderTop: 1, borderColor: 'divider', gap: 1 }}>
          <Button color="inherit" onClick={onClose} sx={{ marginInlineEnd: { xs: 'auto', md: 0 } }}>
            {t('gift-card.guide.skip')}
          </Button>

          <Stack
            direction="row"
            aria-hidden
            sx={{
              mx: 'auto',
              gap: 1.25,
              alignItems: 'center',
              display: { xs: 'none', md: 'flex' },
            }}
          >
            {steps.map((item, i) => (
              <Box
                key={item.key}
                sx={{
                  position: 'relative',
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], i < index ? 0.56 : 0.24),
                  transition: theme.transitions.create('background-color'),
                }}
              >
                {i === index && (
                  <Box
                    component={m.span}
                    layoutId={`guide-dot-${guide}`}
                    transition={SPRING}
                    sx={{
                      position: 'absolute',
                      inset: '-1px -5px',
                      borderRadius: 4,
                      bgcolor: 'primary.main',
                    }}
                  />
                )}
              </Box>
            ))}
          </Stack>

          {index > 0 && (
            <Button variant="outlined" color="inherit" onClick={() => go(index - 1)}>
              {t('gift-card.guide.back')}
            </Button>
          )}
          <Button
            variant="contained"
            onClick={() => (isLast ? onClose() : go(index + 1))}
            endIcon={isLast ? <Check size={18} /> : <Forward size={18} />}
            sx={{
              minWidth: 112,
              '& .MuiButton-endIcon': {
                transition: theme.transitions.create('transform', { duration: 200 }),
              },
              // Written for LTR; the RTL plugin mirrors the translate.
              ...(!isLast && { '&:hover .MuiButton-endIcon': { transform: 'translateX(3px)' } }),
            }}
          >
            {isLast ? t('gift-card.guide.done') : t('gift-card.guide.next')}
          </Button>
        </DialogActions>
      </MotionConfig>
    </Dialog>
  );
};

export default GuideDialog;
