import type { StackProps, CircularProgressProps } from '@mui/material';

export interface LoadingSectionProps {
  show: boolean | undefined;
  stackProps?: StackProps;
  circularProgressProps?: CircularProgressProps;
}
