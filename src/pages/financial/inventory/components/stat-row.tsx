import type { StackProps } from '@mui/material';
import type { FC, ReactNode } from 'react';

import { Box, Divider, Skeleton, Stack, Typography, typographyClasses } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';

// ----------------------------------------------------------------------

/**
 * The panels' type, a step smaller on phones so a label and its figure still
 * share one line there. `md` sits on a row's main line, `sm` on its sub-line.
 */
export const FIGURE_TYPOGRAPHY = {
  md: { xs: 'subtitle2', sm: 'subtitle1' },
  sm: { xs: 'caption', sm: 'body2' },
} as const;

const LABEL_TYPOGRAPHY = { xs: 'caption', sm: 'body2' } as const;
const ICON_SIZE = { xs: 16, sm: 24 };

// ----------------------------------------------------------------------

/** The grey panel the design groups related figures in, a rule between each. */
export const StatPanel: FC<StackProps> = ({ sx, ...other }) => (
  <Stack
    divider={<Divider flexItem />}
    {...other}
    sx={[
      {
        gap: { xs: 1.5, sm: 2 },
        p: { xs: 1, sm: 2, md: 3 },
        borderRadius: 2,
        bgcolor: 'background.neutral',
      },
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
  /** While the figure is still on its way — a placeholder instead of the dash. */
  loading?: boolean;
}

/** An amount as a panel shows it — the mappers have already cut it to its unit. */
export const Figure: FC<FigureProps> = ({
  value,
  unit,
  color,
  size = 'md',
  align = 'end',
  loading,
}) => {
  const typography = FIGURE_TYPOGRAPHY[size];

  // Only before the first answer — a refetch keeps the figure it has.
  if (loading && value == null)
    return (
      <Typography sx={{ typography }}>
        <Skeleton variant="text" width={size === 'md' ? 120 : 80} />
      </Typography>
    );

  return (
    <ShowCurrency
      value={value}
      currencyType={unit}
      stackProps={{
        sx: {
          justifyContent: align === 'end' ? 'flex-end' : 'flex-start',
          color,
          // Sized from the stack: a `sx` in `typographyProps` would replace the
          // amount's own and drop its `direction`.
          [`& .${typographyClasses.root}`]: { typography },
        },
      }}
    />
  );
};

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
}

/**
 * One figure of a panel: the label with its icon on one side, the value on the
 * other, and an optional muted line under it — the price a volume traded at.
 * Each line stays one line: the figure keeps its full width, and a label too
 * long for what is left is cut short rather than wrapped.
 */
export const StatRow: FC<StatRowProps> = ({
  icon,
  label,
  labelAdornment,
  value,
  valueAdornment,
  subLabel,
  subValue,
}) => (
  <Stack sx={{ gap: { xs: 0.5, sm: 1 } }}>
    <Stack
      direction="row"
      sx={{ gap: { xs: 1, sm: 2 }, alignItems: 'center', justifyContent: 'space-between' }}
    >
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', minWidth: 0 }}>
        {icon ? (
          <Box
            sx={{
              display: 'flex',
              flexShrink: 0,
              '& svg': { width: ICON_SIZE, height: ICON_SIZE },
            }}
          >
            {icon}
          </Box>
        ) : null}
        <Typography noWrap sx={{ typography: LABEL_TYPOGRAPHY }}>
          {label}
        </Typography>
        {labelAdornment}
      </Stack>
      <Stack direction="row" sx={{ gap: { xs: 1, sm: 2 }, alignItems: 'center', flexShrink: 0 }}>
        {valueAdornment}
        {value}
      </Stack>
    </Stack>

    {subLabel ? (
      <Stack
        direction="row"
        sx={{
          gap: { xs: 1, sm: 2 },
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'text.secondary',
        }}
      >
        <Typography noWrap sx={{ typography: LABEL_TYPOGRAPHY }}>
          {subLabel}
        </Typography>
        <Box sx={{ flexShrink: 0 }}>{subValue}</Box>
      </Stack>
    ) : null}
  </Stack>
);
