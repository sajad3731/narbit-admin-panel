import type {
  BoxProps,
  SwitchProps,
  FormGroupProps,
  FormLabelProps,
  FormControlProps,
  FormHelperTextProps,
  FormControlLabelProps,
} from '@mui/material';

import { Controller, useFormContext } from 'react-hook-form';

import { Box, Switch, FormGroup, FormLabel, FormControl, FormControlLabel } from '@mui/material';

import { HelperText } from './help-text';

// ----------------------------------------------------------------------

export type RHFSwitchProps = Omit<FormControlLabelProps, 'control'> & {
  name: string;
  helperText?: React.ReactNode;
  slotProps?: {
    wrapper?: BoxProps;
    switch?: SwitchProps;
    controlLabel?: FormControlLabelProps['slotProps'];
    helperText?: FormHelperTextProps;
  };
};

export function RHFSwitch({ name, helperText, label, slotProps, sx, ...other }: RHFSwitchProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        // const isChecked = Boolean(field.value);
        <Box {...slotProps?.wrapper}>
          <FormControlLabel
            label={label}
            slotProps={slotProps?.controlLabel}
            control={
              <Switch
                {...field}
                checked={field.value}
                {...slotProps?.switch}
                slotProps={{
                  ...slotProps?.switch?.slotProps,
                  input: {
                    id: `${name}-switch`,
                    ...(!label && { 'aria-label': `${name} switch` }),
                    ...slotProps?.switch?.slotProps?.input,
                  },
                }}
              />
            }
            sx={[{ mx: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
            {...other}
          />

          <HelperText
            {...slotProps?.helperText}
            errorMessage={error?.message}
            helperText={helperText}
          />
        </Box>
      )}
    />
  );
}

// ----------------------------------------------------------------------

// export type RHFCustomSwitchProps = Omit<FormControlLabelProps, 'control'> & {
//   name: string;
//   helperText?: React.ReactNode;
//   slotProps?: {
//     wrapper?: StackProps;
//     switch?: SwitchProps;
//     helperText?: FormHelperTextProps;
//   };
//   disabled?: boolean;
// };

// export function RHFCustomSwitch({
//   name,
//   helperText,
//   label,
//   slotProps,
//   sx,
//   disabled,
//   ...other
// }: RHFCustomSwitchProps) {
//   const { control } = useFormContext();

//   return (
//     <Controller
//       name={name}
//       control={control}
//       render={({ field, fieldState: { error } }) => (
//         <>
//           <Stack
//             alignItems="center"
//             justifyContent="center"
//             pr={1}
//             borderRadius={1}
//             {...slotProps?.wrapper}
//           >
//             <FormControlLabel
//               label={label}
//               disabled={disabled}
//               sx={{ m: 0.5 }}
//               control={
//                 <Switch
//                   {...field}
//                   checked={field.value}
//                   {...slotProps?.switch}
//                   slotProps={{
//                     ...slotProps?.switch?.slotProps,
//                     input: {
//                       id: `${name}-switch`,
//                       ...(!label && { 'aria-label': `${name} switch` }),
//                       ...slotProps?.switch?.slotProps?.input,
//                     },
//                   }}
//                   sx={[{ mx: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
//                   {...other}
//                 />
//               }
//             />
//           </Stack>
//           <HelperText
//             {...slotProps?.helperText}
//             errorMessage={error?.message}
//             helperText={helperText}
//           />
//         </>
//       )}
//     />
//   );
// }

// ----------------------------------------------------------------------

type RHFMultiSwitchProps = FormGroupProps & {
  name: string;
  label?: string;
  helperText?: React.ReactNode;
  options: {
    label: string;
    value: string;
  }[];
  slotProps?: {
    wrapper?: FormControlProps;
    switch: SwitchProps;
    formLabel?: FormLabelProps;
    helperText?: FormHelperTextProps;
  };
};

export function RHFMultiSwitch({
  name,
  label,
  options,
  helperText,
  slotProps,
  ...other
}: RHFMultiSwitchProps) {
  const { control } = useFormContext();

  const getSelected = (selectedItems: string[], item: string) =>
    selectedItems.includes(item)
      ? selectedItems.filter((value) => value !== item)
      : [...selectedItems, item];

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormControl component="fieldset" {...slotProps?.wrapper}>
          {label && (
            <FormLabel
              component="legend"
              {...slotProps?.formLabel}
              sx={[
                { mb: 1, typography: 'body2' },
                ...(Array.isArray(slotProps?.formLabel?.sx)
                  ? slotProps.formLabel.sx
                  : [slotProps?.formLabel?.sx]),
              ]}
            >
              {label}
            </FormLabel>
          )}

          <FormGroup {...other}>
            {options.map((option) => (
              <FormControlLabel
                key={option.value}
                control={
                  <Switch
                    checked={field.value.includes(option.value)}
                    onChange={() => field.onChange(getSelected(field.value, option.value))}
                    {...slotProps?.switch}
                    slotProps={{
                      ...slotProps?.switch?.slotProps,
                      input: {
                        id: `${option.label}-switch`,
                        ...(!option.label && { 'aria-label': `${option.label} switch` }),
                        ...slotProps?.switch?.slotProps?.input,
                      },
                    }}
                  />
                }
                label={option.label}
              />
            ))}
          </FormGroup>

          <HelperText
            {...slotProps?.helperText}
            disableGutters
            errorMessage={error?.message}
            helperText={helperText}
          />
        </FormControl>
      )}
    />
  );
}
