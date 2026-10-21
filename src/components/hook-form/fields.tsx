import { RHFAutocomplete } from './rhf-autocomplete';
import { RHFCardNumber } from './rhf-card-number';
import { RHFCheckbox, RHFMultiCheckbox } from './rhf-checkbox';
import { RHFCode } from './rhf-code';
import { RHFDatePicker, RHFDateTimePicker, RHFTimePicker } from './rhf-date-picker';
import { RHFDateRangePicker } from './rhf-date-range-picker';
import { RHFEditor } from './rhf-editor';
import { RHFEnumSwitch } from './rhf-enum-switch';
import { RHFNumberInput } from './rhf-number-input';
import { RHFPhoneUser } from './rhf-phone-user';
import { RHFRadioGroup } from './rhf-radio-group';
import { RHFRating } from './rhf-rating';
import { RHFMultiSelect, RHFSelect } from './rhf-select';
import { RHFShebaNumber } from './rhf-sheba-number';
import { RHFSlider } from './rhf-slider';
import { RHFMultiSwitch, RHFSwitch } from './rhf-switch';
import { RHFTextField } from './rhf-text-field';
import { RHFUpload, RHFUploadAvatar, RHFUploadBox } from './rhf-upload';
import { RHFUserAutocomplete } from './rhf-user-autocomplete';

// ----------------------------------------------------------------------

export const Field = {
  Code: RHFCode,
  Editor: RHFEditor,
  Select: RHFSelect,
  Upload: RHFUpload,
  Switch: RHFSwitch,
  EnumSwitch: RHFEnumSwitch,
  Slider: RHFSlider,
  Rating: RHFRating,
  Text: RHFTextField,
  Checkbox: RHFCheckbox,
  UploadBox: RHFUploadBox,
  RadioGroup: RHFRadioGroup,
  NumberInput: RHFNumberInput,
  MultiSelect: RHFMultiSelect,
  MultiSwitch: RHFMultiSwitch,
  UploadAvatar: RHFUploadAvatar,
  Autocomplete: RHFAutocomplete,
  MultiCheckbox: RHFMultiCheckbox,
  CardNumber: RHFCardNumber,
  ShebaNumber: RHFShebaNumber,
  PhoneUser: RHFPhoneUser,
  UserAutocomplete: RHFUserAutocomplete,
  // Pickers
  DatePicker: RHFDatePicker,
  DateRangePicker: RHFDateRangePicker,
  TimePicker: RHFTimePicker,
  DateTimePicker: RHFDateTimePicker,
};
