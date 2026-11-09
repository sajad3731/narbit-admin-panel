import type { FC, ReactNode } from 'react';

import { useRef, useState, useEffect } from 'react';

import { Box } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  /** CSS width the child is laid out at before scaling. */
  width: number;
  /** Also shrink to stay within this height; the child is then centered. */
  maxHeight?: number;
  children: ReactNode;
};

/** Lays a child out at `width` CSS px and scales it down to fit the box. */
export const FitToWidth: FC<Props> = ({ width, maxHeight, children }) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ scale: 1, height: 0, offset: 0 });

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return undefined;
    const update = () => {
      const available = outer.clientWidth;
      const natural = inner.offsetHeight;
      const scale = Math.min(
        1,
        available / width,
        maxHeight && natural ? maxHeight / natural : Infinity
      );
      setSize({ scale, height: natural * scale, offset: (available - width * scale) / 2 });
    };
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [width, maxHeight]);

  return (
    <Box
      ref={outerRef}
      dir="ltr"
      // minWidth 0: the unscaled child must not widen a flex / grid parent.
      sx={{ width: 1, minWidth: 0, overflow: 'hidden', height: size.height || 'auto' }}
    >
      <Box
        ref={innerRef}
        // Inline style, not sx: the RTL style plugin mirrors translateX and
        // `left` keywords, and this box is laid out LTR on purpose.
        style={{
          width,
          transform: `translateX(${Math.max(0, size.offset)}px) scale(${size.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
