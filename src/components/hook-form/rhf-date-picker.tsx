import type { TimePickerProps } from '@mui/x-date-pickers/TimePicker';
import type { DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import type { DateTimePickerProps } from '@mui/x-date-pickers/DateTimePicker';
import type { PickersTextFieldProps } from '@mui/x-date-pickers/PickersTextField';

import { Controller, useFormContext } from 'react-hook-form';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

// ----------------------------------------------------------------------

/** Default formats — 24-hour, matching the `ampm: false` theme default. */
const FORMAT = {
  date: 'yyyy/MM/dd',
  time: 'HH:mm',
  dateTime: 'yyyy/MM/dd HH:mm',
};

const withSs02 = (className?: string) => `ss02 ${className ?? ''}`.trim();

type SlotProps = NonNullable<DateTimePickerProps['slotProps']> & {
  textField?: Partial<PickersTextFieldProps>;
};

/**
 * Wires the field error into the text field and tags every surface that renders
 * digits with `ss02` so Persian numerals use the right glyph variant.
 */
function pickerSlotProps(
  slotProps: SlotProps | undefined,
  options: { error?: string; clearable: boolean; onClear: () => void }
) {
  const { error, clearable, onClear } = options;

  return {
    ...slotProps,
    ...(clearable && { field: { clearable: true, onClear } }),
    textField: {
      ...slotProps?.textField,
      className: withSs02(slotProps?.textField?.className),
      error: !!error,
      helperText: error ?? slotProps?.textField?.helperText,
    },
    popper: {
      ...slotProps?.popper,
      className: withSs02((slotProps?.popper as any)?.className),
    },
    mobilePaper: {
      ...(slotProps?.mobilePaper as any),
      className: withSs02((slotProps?.mobilePaper as any)?.className),
    },
  };
}

// ----------------------------------------------------------------------

type RHFDatePickerProps = DatePickerProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
  slotProps?: DatePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFDatePicker({
  name,
  slotProps,
  format,
  clearable = false,
  ...other
}: RHFDatePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DatePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          format={format ?? FORMAT.date} // فرمت پیش‌فرض شمسی
          slotProps={
            pickerSlotProps(slotProps, {
              error: error?.message,
              clearable,
              onClear: () => field.onChange(null),
            }) as DatePickerProps['slotProps']
          }
          {...other}
        />
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFTimePickerProps = TimePickerProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
  slotProps?: TimePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFTimePicker({
  name,
  slotProps,
  format,
  clearable = false,
  ...other
}: RHFTimePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TimePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          format={format ?? FORMAT.time}
          slotProps={
            pickerSlotProps(slotProps, {
              error: error?.message,
              clearable,
              onClear: () => field.onChange(null),
            }) as TimePickerProps['slotProps']
          }
          {...other}
        />
      )}
    />
  );
}

// ----------------------------------------------------------------------

type RHFDateTimePickerProps = DateTimePickerProps & {
  name: string;
  /** Show a hover/focus-revealed X button that clears this single field. */
  clearable?: boolean;
  slotProps?: DateTimePickerProps['slotProps'] & {
    textField?: Partial<PickersTextFieldProps>;
  };
};

export function RHFDateTimePicker({
  name,
  slotProps,
  format,
  clearable = false,
  ...other
}: RHFDateTimePickerProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DateTimePicker
          {...field}
          value={field.value ?? null}
          onChange={(newValue) => {
            field.onChange(newValue);
          }}
          format={format ?? FORMAT.dateTime}
          slotProps={
            pickerSlotProps(slotProps, {
              error: error?.message,
              clearable,
              onClear: () => field.onChange(null),
            }) as DateTimePickerProps['slotProps']
          }
          {...other}
        />
      )}
    />
  );
}
