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
  clearable?: boolean;
  /**
   * Extra content shown at the end of the input, before the built-in popup and
   * clear icons (e.g. a validity mark on a server-checked value).
   *
   * This is a prop rather than something callers pass through
   * `slotProps.textField`, because that path would replace the Autocomplete's
   * own `input` slot — ref, adornments and all — instead of adding to it.
   */
  endAdornment?: React.ReactNode;
  // ✅ اضافه شدن این پراپ برای استخراج فقط یک کلید خاص (مثل code یا id)
  valueKey?: string;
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
  endAdornment,
  valueKey,
  ...other
}: RHFAutocompleteProps) {
  const { control, setValue } = useFormContext();
  const { textField, ...otherSlotProps } = slotProps ?? {};

  const resolvedDisableClearable = clearable !== undefined ? !clearable : disableClearable;
  const uniqueId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        // ✅ تبدیل مقدار فرم (استرینگ) به آبجکت برای نمایش در MUI Autocomplete
        const getMappedValue = () => {
          if (!valueKey) return field.value ?? (other.multiple ? [] : null);

          if (other.multiple) {
            return (field.value || []).map(
              (val: any) => other.options.find((opt) => opt[valueKey] === val) ?? val
            );
          }
          return other.options.find((opt) => opt[valueKey] === field.value) ?? null;
        };

        return (
          <Autocomplete
            autoComplete={false}
            autoHighlight={false}
            disableClearable={resolvedDisableClearable}
            {...field}
            value={getMappedValue()} // ✅ پاس دادن آبجکت پیدا شده به جای استرینگ خالص
            id={`rhf-autocomplete-${uniqueId}`}
            onChange={(_event, newValue) => {
              // ✅ موقع انتخاب کاربر، فقط کلید مشخص شده (مثل code) رو تو فرم ذخیره می‌کنیم
              let formValue = newValue;

              if (valueKey && newValue) {
                formValue = other.multiple
                  ? newValue.map((val: any) => val[valueKey] ?? val)
                  : (newValue[valueKey] ?? newValue);
              } else if (valueKey && !newValue) {
                formValue = other.multiple ? [] : null;
              }

              setValue(name, formValue, { shouldValidate: true });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                {...textField}
                label={label}
                placeholder={placeholder}
                error={!!error}
                helperText={error?.message ?? helperText}
                slotProps={{
                  ...params.slotProps,
                  ...textField?.slotProps,
                  input: {
                    ...params.slotProps.input,
                    ...textField?.slotProps?.input,
                    // Prepend, so the popup/clear icons survive.
                    ...(endAdornment && {
                      endAdornment: (
                        <>
                          {endAdornment}
                          {params.slotProps.input.endAdornment}
                        </>
                      ),
                    }),
                  },
                  htmlInput: {
                    ...params.slotProps.htmlInput,
                    ...textField?.slotProps?.htmlInput,
                    autoComplete: 'one-time-code',
                    'data-form-type': 'other',
                    'data-lpignore': 'true',
                    'data-1p-ignore': 'true',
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
        );
      }}
    />
  );
}
