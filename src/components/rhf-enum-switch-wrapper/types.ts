import type { SwitchProps, FormControlLabelProps } from '@mui/material';

export interface RHFEnumSwitchWrapperProps<T extends string = string> {
  name: string;

  activeEnum: T;
  inactiveEnum: T;

  activeLabel?: React.ReactNode;
  inactiveLabel?: React.ReactNode;

  /** اگر پاس ندی، از isSubmitting فرم استفاده می‌کنه */
  disabled?: boolean;

  /**
   * قبل از اعمال تغییر مقدار صدا زده می‌شود. اگر `false` برگرداند تغییر بلاک می‌شود.
   */
  onBeforeChange?: (nextValue: T) => boolean | void;

  /** رنگ خود Switch */
  activeColor?: SwitchProps['color'];
  inactiveColor?: SwitchProps['color'];

  /** استایل‌های حالت فعال/غیرفعال */
  activeBgColor?: string;
  inactiveBgColor?: string;

  activeTextColor?: string;
  inactiveTextColor?: string;

  /** سایز و props سوییچ */
  switchProps?: Omit<SwitchProps, 'checked' | 'onChange' | 'name'>;

  /** slotProps controlLabel */
  controlLabelSlotProps?: FormControlLabelProps['slotProps'];
}
