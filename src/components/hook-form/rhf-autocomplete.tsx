import { useId } from 'react';
import type { TextFieldProps } from '@mui/material/TextField';
import type { AutocompleteProps } from '@mui/material/Autocomplete';

import { Controller, useFormContext } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

type Multiple = boolean | undefined;
type DisableClearable = boolean | undefined;
type FreeSolo = boolean | undefined;
type ExcludedProps = 'renderInput';

export type AutocompleteBaseProps = Omit<
  AutocompleteProps<any, Multiple, DisableClearable, FreeSolo>,
  ExcludedProps
>;

export type RHFAutocompleteProps = AutocompleteBaseProps & {
  name: string;
  label?: string;
  placeholder?: string;
  helperText?: React.ReactNode;
  /**
   * Show the clear (X) button. MUI already reveals it on hover/focus when there
   * is a value; this just makes the API uniform with the other Field components.
   * Leave undefined to keep MUI's default behavior.
   */
  clearable?: boolean;
  slotProps?: AutocompleteBaseProps['slotProps'] & {
    textField?: Partial<TextFieldProps>;
  };
};

export function RHFAutocomplete({
  name,
  label,
  slotProps,
  helperText,
  placeholder,
  clearable,
  disableClearable,
  ...other
}: RHFAutocompleteProps) {
  const { control, setValue } = useFormContext();
  const { textField, ...otherSlotProps } = slotProps ?? {};

  // Only override MUI's default when `clearable` is explicitly provided.
  const resolvedDisableClearable = clearable !== undefined ? !clearable : disableClearable;

  // Unique ID per instance — prevents Chrome from linking fields to saved data
  const uniqueId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          // ✅ Disables MUI's own autocomplete highlight behavior
          autoComplete={false}
          // ✅ Disables MUI's built-in browser autoComplete forwarding
          autoHighlight={false}
          disableClearable={resolvedDisableClearable}
          {...field}
          // ✅ Randomized id prevents browser from recognizing the field
          id={`rhf-autocomplete-${uniqueId}`}
          onChange={(_event, newValue) => setValue(name, newValue, { shouldValidate: true })}
          renderInput={(params) => (
            <TextField
              {...params}
              {...textField}
              label={label}
              placeholder={placeholder}
              error={!!error}
              helperText={error?.message ?? helperText}
              slotProps={{
                ...textField?.slotProps,
                htmlInput: {
                  ...params.inputProps,
                  ...textField?.slotProps?.htmlInput,

                  // ✅ Non-standard value — Chrome doesn't recognize it,
                  // so it won't attempt to autofill
                  autoComplete: 'one-time-code',

                  // ✅ Prevents Chrome's heuristics from matching
                  // this input to known field types
                  'data-form-type': 'other',

                  // ✅ Extra signal for password managers
                  'data-lpignore': 'true',
                  'data-1p-ignore': 'true', // 1Password
                },
              }}
            />
          )}
          slotProps={{
            ...otherSlotProps,
            chip: {
              size: 'small',
              variant: 'soft',
              ...otherSlotProps?.chip,
            },
          }}
          {...other}
        />
      )}
    />
  );
}
