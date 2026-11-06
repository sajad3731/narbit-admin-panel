import type { FC, ReactNode } from 'react';
import type { ClientScheme } from './client-tokens';

import { Box } from '@mui/material';

import { CLIENT_FONT, CLIENT_TOKENS } from './client-tokens';

// ----------------------------------------------------------------------
// A stand-in user panel page for the preview: the real header and bottom-nav
// sizes, the 1040px content column, grey blocks for content. It only has to
// put the announcement in believable surroundings, not show real data.

type Props = {
  scheme: ClientScheme;
  /** Frame width in CSS px; decides desktop chrome vs mobile chrome. */
  width: number;
  /** Shown where the alert's anchor would be; here, the top of the content. */
  alert?: ReactNode;
};

const Block: FC<{ h: number; w?: string | number; r?: number; bg: string }> = ({
  h,
  w = '100%',
  r = 12,
  bg,
}) => <Box aria-hidden sx={{ height: h, width: w, borderRadius: `${r}px`, bgcolor: bg }} />;

export const ClientPageMock: FC<Props> = ({ scheme, width, alert }) => {
  const tk = CLIENT_TOKENS[scheme];
  const desktop = width >= 1024;
  const sk = tk.skeleton;

  return (
    <Box
      dir="rtl"
      lang="fa"
      sx={{
        fontFamily: CLIENT_FONT,
        minHeight: '100%',
        bgcolor: desktop ? tk.pageDesktop : tk.background,
        color: tk.foreground,
        pb: desktop ? '48px' : '120px',
      }}
    >
      {/* header: 80px desktop / 72px mobile, logo at the start */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          height: desktop ? 80 : 72,
          borderBottom: `1px solid ${tk.border}`,
          bgcolor: scheme === 'dark' ? 'rgba(10,10,10,0.8)' : 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(4px)',
        }}
      >
        <Box
          sx={{
            height: '100%',
            mx: 'auto',
            maxWidth: desktop ? 1280 : undefined,
            px: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          <Box sx={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.02em' }}>ناربیت</Box>
          {desktop && (
            <Box sx={{ display: 'flex', gap: '20px' }}>
              {[56, 48, 64, 52].map((w, i) => (
                <Block key={i} h={10} w={w} r={6} bg={sk} />
              ))}
            </Box>
          )}
          <Box sx={{ flex: 1 }} />
          <Block h={36} w={36} r={18} bg={sk} />
          <Block h={36} w={36} r={18} bg={sk} />
        </Box>
      </Box>

      {/* content column */}
      <Box
        sx={{
          mx: 'auto',
          width: '100%',
          maxWidth: 1040,
          px: desktop ? '20px' : '16px',
          pt: desktop ? '16px' : '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {alert}

        <Box
          sx={{
            borderRadius: '12px',
            bgcolor: tk.card,
            border: `1px solid ${tk.border}`,
            p: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <Block h={12} w={120} r={6} bg={sk} />
          <Block h={28} w={220} r={8} bg={sk} />
          <Box sx={{ display: 'flex', gap: '8px', mt: '8px' }}>
            <Block h={40} w={desktop ? 140 : '50%'} r={8} bg={sk} />
            <Block h={40} w={desktop ? 140 : '50%'} r={8} bg={sk} />
          </Box>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: desktop ? 'repeat(3, 1fr)' : '1fr 1fr',
            gap: '12px',
          }}
        >
          {Array.from({ length: desktop ? 3 : 4 }, (_, i) => (
            <Block key={i} h={desktop ? 120 : 96} bg={sk} />
          ))}
        </Box>

        <Box
          sx={{
            borderRadius: '12px',
            bgcolor: tk.card,
            border: `1px solid ${tk.border}`,
            p: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {Array.from({ length: 6 }, (_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Block h={32} w={32} r={16} bg={sk} />
              <Block h={10} w="30%" r={6} bg={sk} />
              <Box sx={{ flex: 1 }} />
              <Block h={10} w="18%" r={6} bg={sk} />
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

/** The floating mobile bottom nav; sits outside the scroll, like `position: fixed`. */
export const ClientBottomNav: FC<{ scheme: ClientScheme }> = ({ scheme }) => {
  const tk = CLIENT_TOKENS[scheme];

  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        insetInline: '16px',
        bottom: '12px',
        zIndex: 2,
        height: 64,
        borderRadius: '20px',
        border: `1px solid ${tk.border}`,
        bgcolor: tk.card,
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        alignItems: 'center',
        justifyItems: 'center',
      }}
    >
      {Array.from({ length: 4 }, (_, i) => (
        <Block key={i} h={24} w={24} r={6} bg={i === 0 ? '#ff5c00' : tk.skeleton} />
      ))}
    </Box>
  );
};
