import type { FC } from 'react';
import type { GuideId } from './types';

import { BookOpen } from 'lucide-react';
import { lazy, useState, Suspense } from 'react';

import { Box, Button, Tooltip, IconButton } from '@mui/material';

import { useTranslate } from '@/locales';

import { useGuideSeen } from './use-guide-seen';

// ----------------------------------------------------------------------

// The dialog carries every picture; it loads the first time a guide is opened.
const GuideDialog = lazy(() => import('./guide-dialog'));

/** Marks a guide nobody has opened in this browser yet. */
const NewDot: FC = () => (
  <Box
    aria-hidden
    sx={{
      position: 'absolute',
      top: -3,
      insetInlineEnd: -3,
      width: 8,
      height: 8,
      borderRadius: '50%',
      bgcolor: 'primary.main',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        bgcolor: 'primary.main',
        animation: 'guide-dot-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      '@keyframes guide-dot-ping': {
        '0%': { transform: 'scale(1)', opacity: 0.6 },
        '70%, 100%': { transform: 'scale(2.6)', opacity: 0 },
      },
      '@media (prefers-reduced-motion: reduce)': { '&::after': { animation: 'none' } },
    }}
  />
);

type Props = {
  guide: GuideId;
  /** Step the guide opens on. */
  initialStep?: string;
  /** Icon only, for headers that already hold several actions. */
  compact?: boolean;
};

/** The "how this page works" button, with its dialog. */
export const GuideButton: FC<Props> = ({ guide, initialStep, compact = false }) => {
  const { t } = useTranslate('common');
  const { seen, markSeen } = useGuideSeen(guide);
  const [open, setOpen] = useState(false);
  // Stays mounted after the first open so the closing transition can play.
  const [loaded, setLoaded] = useState(false);

  const show = () => {
    setLoaded(true);
    setOpen(true);
    markSeen();
  };

  const label = t('gift-card.guide.open');

  return (
    <>
      {compact ? (
        <Tooltip title={label}>
          <IconButton aria-label={label} onClick={show} sx={{ border: 1, borderColor: 'divider' }}>
            <Box component="span" sx={{ position: 'relative', display: 'grid' }}>
              <BookOpen size={18} />
              {!seen && <NewDot />}
            </Box>
          </IconButton>
        </Tooltip>
      ) : (
        <Button
          variant="outlined"
          color="inherit"
          onClick={show}
          startIcon={
            <Box component="span" sx={{ position: 'relative', display: 'grid' }}>
              <BookOpen size={18} />
              {!seen && <NewDot />}
            </Box>
          }
        >
          {label}
        </Button>
      )}

      {loaded && (
        <Suspense fallback={null}>
          <GuideDialog
            guide={guide}
            open={open}
            onClose={() => setOpen(false)}
            initialStep={initialStep}
          />
        </Suspense>
      )}
    </>
  );
};
