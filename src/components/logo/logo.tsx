import type { LinkProps } from '@mui/material/Link';

import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import { styled } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export type LogoProps = LinkProps & {
  isSingle?: boolean;
  disabled?: boolean;
};

export function Logo({
  sx,
  disabled,
  className,
  href = '/',
  isSingle = true,
  ...other
}: LogoProps) {
  const singleLogo = (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <g clipPath="url(#clip0_1201_22778)">
        <path
          d="M18.7501 0.299005L18.2793 0.619521L17.8214 0.929282L12.4451 4.57542H12.4433L5.69684 0L0.456114 3.55364L0 3.8634V20.1387L5.24989 23.701L5.72065 23.3805L6.1786 23.0707L11.5549 19.4246H11.5567L18.3032 24L20.1331 22.7588L23.5439 20.4464L24 20.1366V3.86125L18.7501 0.299005ZM18.3032 22.7588L5.26271 13.9177V22.4663L0.915891 19.5171V5.1089L22.6262 19.8268L18.3032 22.7588ZM5.69684 1.24119L18.7373 10.0823V1.53375L23.0841 4.48293V18.8911L1.37384 4.17316L5.69684 1.24119Z"
          fill="#71717A"
        />
      </g>
      <defs>
        <clipPath id="clip0_1201_22778">
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );

  const fullLogo = (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <g clipPath="url(#clip0_1201_22778)">
        <path
          d="M18.7501 0.299005L18.2793 0.619521L17.8214 0.929282L12.4451 4.57542H12.4433L5.69684 0L0.456114 3.55364L0 3.8634V20.1387L5.24989 23.701L5.72065 23.3805L6.1786 23.0707L11.5549 19.4246H11.5567L18.3032 24L20.1331 22.7588L23.5439 20.4464L24 20.1366V3.86125L18.7501 0.299005ZM18.3032 22.7588L5.26271 13.9177V22.4663L0.915891 19.5171V5.1089L22.6262 19.8268L18.3032 22.7588ZM5.69684 1.24119L18.7373 10.0823V1.53375L23.0841 4.48293V18.8911L1.37384 4.17316L5.69684 1.24119Z"
          fill="#71717A"
        />
      </g>
      <defs>
        <clipPath id="clip0_1201_22778">
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );

  return (
    <LogoRoot
      component={RouterLink}
      href={href}
      aria-label="Logo"
      underline="none"
      className={mergeClasses([logoClasses.root, className])}
      sx={[
        {
          width: 24,
          height: 24,
          ...(!isSingle && { width: 'auto', height: 24 }),
          ...(disabled && { pointerEvents: 'none' }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {isSingle ? singleLogo : fullLogo}
    </LogoRoot>
  );
}

// ----------------------------------------------------------------------

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  color: 'transparent',
  display: 'inline-flex',
  verticalAlign: 'middle',
}));
