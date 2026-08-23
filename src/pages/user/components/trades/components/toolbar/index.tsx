import type { TradeSideType } from '@/api/generated/api';
import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid } from '@mui/material';

import type { FormValues } from '../../schema';
import { TradesFilters } from './trades-filters';
import { TradesTabs } from './trades-tabs';

// ----------------------------------------------------------------------

interface TradesToolbarProps {
  onChangeSide: (side: TradeSideType | null) => void;
}

// ----------------------------------------------------------------------

export const TradesToolbar: FC<TradesToolbarProps> = ({ onChangeSide }) => {
  const { control } = useFormContext<FormValues>();
  const side = useWatch({ control, name: 'side' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        p: 2,
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Grid
        size={{
          xs: 12,
          // , lg: 3
        }}
      >
        <TradesTabs value={side} onChange={onChangeSide} />
      </Grid>
      <Grid
        size={{
          xs: 12,
          // , lg: 9
        }}
      >
        <TradesFilters />
      </Grid>
    </Grid>
  );
};
