import type { TextFieldProps } from '@mui/material/TextField';

import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';

import { formatCardNumber, normalizeCardNumber } from '@/utils/bank';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import type { FC } from 'react';

// ----------------------------------------------------------------------

export type RHFCardNumberProps = TextFieldProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
};

export const RHFCardNumber: FC<RHFCardNumberProps> = ({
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
          value={formatCardNumber(field.value) || ''}
          onChange={(event) => {
            const normalized = normalizeCardNumber(event.target.value);
            field.onChange(normalized);
          }}
          error={!!error}
          helperText={error?.message ?? helperText}
          sx={[...(Array.isArray(sx) ? sx : [sx])]}
          slotProps={{
            ...slotProps,

            htmlInput: {
              ...slotProps?.htmlInput,
              autoComplete: 'new-password', // Disable autocomplete and autofill
              style: { textAlign: 'center', letterSpacing: '2px', direction: 'ltr' },
            },
            input: {
              ...slotProps?.input,
              sx: {
                textAlign: 'center',
                direction: 'ltr',
              },
              endAdornment: (
                <InputAdornment position="start">
                  <Box
                    // component="img"
                    // src={BankLogo}
                    // alt="bank"
                    sx={{ width: 20, height: 20 }}
                  />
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
