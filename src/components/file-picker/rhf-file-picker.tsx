import type { FilePickerProps } from './file-picker';

import { Controller, useFormContext } from 'react-hook-form';

import { FilePicker } from './file-picker';

// ----------------------------------------------------------------------

export type RHFFilePickerProps = Omit<FilePickerProps, 'value' | 'onChange'> & {
  name: string;
};

export const RHFFilePicker = ({ name, helperText, ...other }: RHFFilePickerProps) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FilePicker
          value={field.value ?? null}
          onChange={(id) => field.onChange(id)}
          error={!!error}
          helperText={error?.message ?? helperText}
          {...other}
        />
      )}
    />
  );
};
