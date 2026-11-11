import type { FC, ReactNode } from 'react';

import { Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';

// ----------------------------------------------------------------------

type Tone = 'default' | 'error' | 'warning';

interface StatTileProps {
  label: string;
  value: ReactNode;
  /** One line of context under the figure, e.g. what it is made of. */
  caption?: ReactNode;
  /** Shown beside the label when the tone is not default, so the state never rests on colour. */
  icon?: ReactNode;
  tone?: Tone;
  loading?: boolean;
}

/** A single headline figure: when the story is one number, the number is the chart. */
export const StatTile: FC<StatTileProps> = ({
  label,
  value,
  caption,
  icon,
  tone = 'default',
  loading,
}) => {
  const toned = tone !== 'default';

  return (
    <Card
      sx={{
        height: 1,
        ...(toned && {
          bgcolor: `${tone}.lighter`,
          color: `${tone}.darker`,
        }),
      }}
    >
      <CardContent sx={{ '&:last-child': { pb: 2.5 } }}>
        <Stack spacing={1}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minHeight: 20 }}>
            {toned && icon}
            <Typography
              variant="subtitle2"
              component="h3"
              sx={{ color: toned ? 'inherit' : 'text.secondary' }}
            >
              {label}
            </Typography>
          </Stack>
          <Typography variant="h3" component="p" className="ss02" sx={{ lineHeight: 1.2 }}>
            {loading ? <Skeleton width="60%" /> : value}
          </Typography>
          {caption && (
            <Typography
              variant="caption"
              className="ss02"
              sx={{ color: toned ? 'inherit' : 'text.secondary', minHeight: 18 }}
            >
              {loading ? <Skeleton width="80%" /> : caption}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
