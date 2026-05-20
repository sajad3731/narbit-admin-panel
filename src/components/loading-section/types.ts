import type { StackProps } from '@mui/material/Stack';
import type { CircularProgressProps } from '@mui/material/CircularProgress';

export interface LoadingSectionProps {
  show: boolean | undefined;
  stackProps?: StackProps;
  circularProgressProps?: CircularProgressProps;
}
