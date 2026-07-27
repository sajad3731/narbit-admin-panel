import type { ChipProps, FormControlLabelProps, SwitchProps } from '@mui/material';

export interface RHFEnumSwitchWrapperProps<T extends string = string> {
  name: string;

  activeEnum: T;
  inactiveEnum: T;

  activeLabel?: React.ReactNode;
  inactiveLabel?: React.ReactNode;

  /**
   * لیبل کناری فیلد (سمت trailing) مثل «وضعیت». اگر پاس داده شود چیدمان به صورت
   * space-between رندر می‌شود.
   */
  label?: React.ReactNode;

  /**
   * فقط‌خواندنی؛ به جای سوییچ یک چیپ لیبل‌دار (بدون دکمه‌ی سوییچ) نمایش می‌دهد.
   * جایگزین الگوی `!mode ? <TChip/> : <RHFEnumSwitchWrapper/>`.
   */
  readOnly?: boolean;

  /** حذف border دور کامپوننت. به‌صورت پیش‌فرض border نمایش داده می‌شود. */
  hideBorder?: boolean;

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

  /** props اضافی برای چیپ حالت readOnly */
  chipProps?: Omit<ChipProps, 'label' | 'color'>;
}
