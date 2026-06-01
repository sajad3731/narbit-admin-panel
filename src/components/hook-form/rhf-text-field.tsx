import type { TextFieldProps } from '@mui/material/TextField';

import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';

import {
  transformValue,
  transformValueOnBlur,
  transformValueOnChange,
} from 'src/utils/rhf-number-transform';

import { ClearAdornment, clearableInputSx } from './clearable-field';

// ----------------------------------------------------------------------

export type RHFTextFieldProps = TextFieldProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
};

export function RHFTextField({
  name,
  helperText,
  slotProps,
  sx,
  clearable = false,
  type = 'text',
  ...other
}: RHFTextFieldProps) {
  const { control } = useFormContext();

  const isNumberType = type === 'number';

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const showClear = clearable && !other.disabled && field.value != null && field.value !== '';

        return (
          <TextField
            {...field}
            fullWidth
            value={isNumberType ? transformValue(field.value) : field.value}
            onChange={(event) => {
              const transformedValue = isNumberType
                ? transformValueOnChange(event.target.value)
                : event.target.value;

              field.onChange(transformedValue);
            }}
            onBlur={(event) => {
              const transformedValue = isNumberType
                ? transformValueOnBlur(event.target.value)
                : event.target.value;

              field.onChange(transformedValue);
            }}
            type={isNumberType ? 'text' : type}
            error={!!error}
            helperText={error?.message ?? helperText}
            sx={[...(clearable ? [clearableInputSx] : []), ...(Array.isArray(sx) ? sx : [sx])]}
            slotProps={{
              ...slotProps,
              htmlInput: {
                ...slotProps?.htmlInput,
                ...(isNumberType && {
                  inputMode: 'decimal',
                  pattern: '[0-9]*\\.?[0-9]*',
                }),
                autoComplete: 'new-password', // Disable autocomplete and autofill
              },
              input: {
                ...slotProps?.input,
                ...(isNumberType && {
                  sx: {
                    direction: 'rtl',
                  },
                }),
                ...(showClear && {
                  endAdornment: <ClearAdornment onClear={() => field.onChange('')} />,
                }),
              },
            }}
            {...other}
          />
        );
      }}
    />
  );
}
