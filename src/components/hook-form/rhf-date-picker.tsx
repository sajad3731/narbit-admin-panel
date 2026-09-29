import type { PickerValidDate } from '@mui/x-date-pickers/models';
import type { TimePickerProps } from '@mui/x-date-pickers/TimePicker';
import type { DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import type { PickersLayoutProps } from '@mui/x-date-pickers/PickersLayout';
import type { DateTimePickerProps } from '@mui/x-date-pickers/DateTimePicker';
import type { PickersTextFieldProps } from '@mui/x-date-pickers/PickersTextField';

import { useRef, useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import useMediaQuery from '@mui/material/useMediaQuery';
import { usePickerContext } from '@mui/x-date-pickers/hooks';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { PickersLayout } from '@mui/x-date-pickers/PickersLayout';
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

/** The query `DateTimePicker` itself uses to pick the desktop variant. */
const DESKTOP_MODE_MEDIA_QUERY = '@media (pointer: fine)';

/**
 * The mobile date-time picker is split into a date step and a time step, and only
 * the "بعدی" button crosses between them. Picking a day *is* the whole date step,
 * so hand the user straight to the clock instead of making them confirm twice.
 *
 * Advancing is keyed on the value changing while the day view is already open —
 * the year/month views change the value too, but they land on the day view rather
 * than leaving it.
 *
 * Mobile only: the desktop picker ships its own layout (`DesktopDateTimePickerLayout`)
 * that grid-places the calendar next to the clock, and swapping in the plain
 * `PickersLayout` renders an empty popper.
 */
function AutoStepPickersLayout(props: PickersLayoutProps<PickerValidDate | null>) {
  const { value, view, hasNextStep, goToNextStep } = usePickerContext();

  const previous = useRef({ view, value });

  useEffect(() => {
    const { view: previousView, value: previousValue } = previous.current;
    previous.current = { view, value };

    const daySelected =
      view === 'day' &&
      previousView === 'day' &&
      value != null &&
      (previousValue == null || previousValue.valueOf() !== value.valueOf());

    if (daySelected && hasNextStep) {
      goToNextStep();
    }
  }, [view, value, hasNextStep, goToNextStep]);

  return <PickersLayout {...props} />;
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
  slots,
  slotProps,
  format,
  clearable = false,
  ...other
}: RHFDateTimePickerProps) {
  const { control } = useFormContext();

  // Matches the picker's own default (`defaultMatches: true` for SSR/jsdom).
  const isDesktop = useMediaQuery(other.desktopModeMediaQuery ?? DESKTOP_MODE_MEDIA_QUERY, {
    defaultMatches: true,
  });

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
          slots={{ ...(!isDesktop && { layout: AutoStepPickersLayout }), ...slots }}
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
