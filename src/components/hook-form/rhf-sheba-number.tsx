import type { TextFieldProps } from '@mui/material/TextField';

import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';

import { normalizeShebaNumber } from '@/utils/bank';
import InputAdornment from '@mui/material/InputAdornment';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

// ----------------------------------------------------------------------

export type RHFShebaNumberProps = TextFieldProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
};

export const RHFShebaNumber: FC<RHFShebaNumberProps> = ({
  name,
  helperText,
  slotProps,
  sx,
  ...other
}) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          onChange={(event) => {
            const normalized = normalizeShebaNumber(event.target.value);
            field.onChange(normalized);
          }}
          onBlur={(event) => {
            const transformedValue = event.target.value;
            field.onChange(transformedValue);
          }}
          error={!!error}
          helperText={error?.message ?? helperText}
          sx={{ ...sx, direction: 'ltr' }}
          slotProps={{
            ...slotProps,
            htmlInput: {
              ...slotProps?.htmlInput,
              autoComplete: 'new-password', // Disable autocomplete and autofill
              style: {
                direction: 'ltr',
                paddingLeft: '20px',
              },
            },
            input: {
              ...slotProps?.input,
              sx: { direction: 'ltr' },
              endAdornment: (
                <InputAdornment position="start">
                  <Typography
                    sx={{
                      fontWeight: 500,
                      color: 'text.secondary',
                    }}
                  >
                    IR
                  </Typography>
                </InputAdornment>
              ),
            },
          }}
          {...other}
        />
      )}
    />
  );
};
