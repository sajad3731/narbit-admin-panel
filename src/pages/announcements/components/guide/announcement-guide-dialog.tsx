import type { FC } from 'react';
import type { LucideIcon } from 'lucide-react';

import { useState, useEffect } from 'react';
import { Send, Users, MapPin, Megaphone, PencilLine, CircleCheck } from 'lucide-react';

import {
  Box,
  List,
  Stack,
  Button,
  useTheme,
  Typography,
  DialogContent,
  DialogActions,
  ListItemButton,
  LinearProgress,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';

import { GuideIllustration } from './guide-illustration';

// ----------------------------------------------------------------------

export type GuideStepKey = 'overview' | 'content' | 'placement' | 'audience' | 'publish';

const STEPS: { key: GuideStepKey; icon: LucideIcon; points: number }[] = [
  { key: 'overview', icon: Megaphone, points: 3 },
  { key: 'content', icon: PencilLine, points: 4 },
  { key: 'placement', icon: MapPin, points: 4 },
  { key: 'audience', icon: Users, points: 3 },
  { key: 'publish', icon: Send, points: 4 },
];

type Props = {
  open: boolean;
  onClose: () => void;
  /** Step to open on, e.g. the guide button inside the audience section. */
  initialStep?: GuideStepKey;
};

/** A five-step walkthrough of the whole feature, from writing to publishing. */
export const AnnouncementGuideDialog: FC<Props> = ({ open, onClose, initialStep }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (open)
      setIndex(
        Math.max(
          0,
          STEPS.findIndex((s) => s.key === initialStep)
        )
      );
  }, [open, initialStep]);

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const titleId = 'announcement-guide-title';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      fullScreen={isMobile}
      aria-labelledby={titleId}
      slotProps={{ paper: { sx: { height: { md: 'min(720px, calc(100% - 64px))' } } } }}
    >
      {isMobile && (
        <LinearProgress
          variant="determinate"
          value={((index + 1) / STEPS.length) * 100}
          aria-hidden
        />
      )}

      <DialogContent sx={{ p: 0, display: 'flex', minHeight: 0 }}>
        {!isMobile && (
          <Box
            component="nav"
            aria-label={t('announcement.guide.steps')}
            sx={{
              width: 280,
              flexShrink: 0,
              p: 3,
              borderInlineEnd: 1,
              borderColor: 'divider',
              bgcolor: 'background.neutral',
            }}
          >
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {t('announcement.guide.label')}
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.5, mb: 3, textWrap: 'balance' }}>
              {t('announcement.guide.heading')}
            </Typography>
            <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
              {STEPS.map((item, i) => {
                const Icon = i < index ? CircleCheck : item.icon;
                return (
                  <ListItemButton
                    key={item.key}
                    selected={i === index}
                    aria-current={i === index ? 'step' : undefined}
                    onClick={() => setIndex(i)}
                    sx={{
                      gap: 1.5,
                      borderRadius: 1,
                      py: 1.25,
                      color: i < index ? 'success.main' : 'text.secondary',
                      '&.Mui-selected': { color: 'text.primary', bgcolor: 'background.paper' },
                    }}
                  >
                    <Icon size={18} aria-hidden />
                    <Typography variant="subtitle2" component="span" sx={{ color: 'inherit' }}>
                      {t(`announcement.guide.${item.key}.nav`)}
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
          }}
        >
          <GuideIllustration step={step.key} />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              px: { xs: 2.5, md: 4 },
              py: { xs: 3, md: 5 },
              overflowY: { md: 'auto' },
            }}
            aria-live="polite"
          >
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {t('announcement.guide.step-of', { n: index + 1, total: STEPS.length })}
            </Typography>
            <Typography id={titleId} variant="h5" component="h2" sx={{ mt: 0.5, mb: 1 }}>
              {t(`announcement.guide.${step.key}.title`)}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2.5, maxWidth: 720 }}>
              {t(`announcement.guide.${step.key}.intro`)}
            </Typography>

            <Box
              component="ul"
              sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1.5, maxWidth: 720 }}
            >
              {Array.from({ length: step.points }, (_, i) => (
                <Stack key={i} component="li" direction="row" spacing={1.5}>
                  <Box
                    aria-hidden
                    sx={{
                      mt: 0.75,
                      width: 6,
                      height: 6,
                      flexShrink: 0,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                    }}
                  />
                  <Typography variant="body2">
                    {t(`announcement.guide.${step.key}.p${i + 1}`)}
                  </Typography>
                </Stack>
              ))}
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ borderTop: 1, borderColor: 'divider', gap: 1 }}>
        <Button color="inherit" onClick={onClose} sx={{ marginInlineEnd: 'auto' }}>
          {t('announcement.guide.skip')}
        </Button>
        {index > 0 && (
          <Button variant="outlined" color="inherit" onClick={() => setIndex(index - 1)}>
            {t('announcement.guide.back')}
          </Button>
        )}
        <Button variant="contained" onClick={() => (isLast ? onClose() : setIndex(index + 1))}>
          {isLast ? t('announcement.guide.done') : t('announcement.guide.next')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
