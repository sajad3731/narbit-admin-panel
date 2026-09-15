import type { StackProps } from '@mui/material';
import type { FC, ReactNode } from 'react';

import { Divider, Stack, Typography } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';

// ----------------------------------------------------------------------

/** The grey panel the design groups related figures in, a rule between each. */
export const StatPanel: FC<StackProps> = ({ sx, ...other }) => (
  <Stack
    divider={<Divider flexItem />}
    {...other}
    sx={[
      { gap: 2, p: { xs: 1, sm: 2, md: 3 }, borderRadius: 2, bgcolor: 'background.neutral' },
      ...(sx ? (Array.isArray(sx) ? sx : [sx]) : []),
    ]}
  />
);

// ----------------------------------------------------------------------

interface FigureProps {
  value?: string | null;
  /** Left out for toman figures — prices, P&L, bank and wallet totals. */
  unit?: string;
  color?: string;
  /** `md` sits on a row's main line, `sm` on its muted sub-line. */
  size?: 'md' | 'sm';
  align?: 'start' | 'end';
}

/** An amount as a panel shows it — the mappers have already cut it to its unit. */
export const Figure: FC<FigureProps> = ({ value, unit, color, size = 'md', align = 'end' }) => (
  <ShowCurrency
    value={value}
    currencyType={unit}
    stackProps={{ sx: { justifyContent: align === 'end' ? 'flex-end' : 'flex-start', color } }}
    typographyProps={{ variant: size === 'md' ? 'subtitle1' : 'body2' }}
  />
);

// ----------------------------------------------------------------------

interface StatRowProps {
  icon?: ReactNode;
  label: ReactNode;
  /** Sits after the label — the alert bell. */
  labelAdornment?: ReactNode;
  value: ReactNode;
  /** Sits before the value — the need chip. */
  valueAdornment?: ReactNode;
  subLabel?: ReactNode;
  subValue?: ReactNode;
  isMobileView?: boolean;
}

/**
 * One figure of a panel: the label with its icon on one side, the value on the
 * other, and an optional muted line under it — the price a volume traded at.
 */
export const StatRow: FC<StatRowProps> = ({
  icon,
  label,
  labelAdornment,
  value,
  valueAdornment,
  subLabel,
  subValue,
  isMobileView,
}) => (
  <Stack sx={{ gap: 1 }}>
    <Stack direction="row" sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
        {icon}
        <Typography
          // sx={{
          //   maxWidth: '50%',
          //   textOverflow: 'ellipsis',
          //   whiteSpace: 'nowrap',
          //   overflow: 'hidden',
          // }}
          variant={isMobileView ? 'caption' : 'body2'}
        >
          {label}
        </Typography>
        {labelAdornment}
      </Stack>
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
        {valueAdornment}
        {value}
      </Stack>
    </Stack>

    {subLabel ? (
      <Stack
        direction="row"
        sx={{
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'text.secondary',
        }}
      >
        <Typography variant={isMobileView ? 'caption' : 'body2'}>{subLabel}</Typography>
        {subValue}
      </Stack>
    ) : null}
  </Stack>
);
