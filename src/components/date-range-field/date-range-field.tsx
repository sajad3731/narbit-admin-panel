import type { FC, MouseEvent } from 'react';

import { CalendarRange } from 'lucide-react';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Box, Popover, TextField } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

interface DateRangeFieldProps {
  /** Names of the two form fields the popover writes into. */
  startName?: string;
  endName?: string;
}

// ----------------------------------------------------------------------

/**
 * The design collapses a date range into a single «تاریخ» control, so the
 * from/to pickers live in a popover behind a read-only summary field.
 */
export const DateRangeField: FC<DateRangeFieldProps> = ({ startName = 'from', endName = 'to' }) => {
  const { t } = useTranslate('common');

  const { control } = useFormContext();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const from = useWatch({ control, name: startName });
  const to = useWatch({ control, name: endName });

  const value = [from && toJalali(from), to && toJalali(to)].filter(Boolean).join(' - ');

  return (
    <>
      <TextField
        className="ss02"
        fullWidth
        label={t('date')}
        value={value}
        onClick={(event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget)}
        slotProps={{
          input: {
            readOnly: true,
            startAdornment: (
              <Box
                component={CalendarRange}
                size={24}
                sx={{ mr: 1, flexShrink: 0, color: 'text.secondary' }}
              />
            ),
          },
          inputLabel: { shrink: value ? true : undefined },
        }}
        sx={{ '& .MuiInputBase-root': { cursor: 'pointer' }, '& input': { cursor: 'pointer' } }}
      />

      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2, mt: 1 } } }}
      >
        <Field.DateRangePicker
          startName={startName}
          endName={endName}
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Popover>
    </>
  );
};
