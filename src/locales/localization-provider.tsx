import 'dayjs/locale/fa';
import 'dayjs/locale/en';

import dayjs from 'dayjs';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { AdapterDateFnsJalali } from '@mui/x-date-pickers/AdapterDateFnsJalali';
import { LocalizationProvider as Provider } from '@mui/x-date-pickers/LocalizationProvider';

import { useTranslate } from './use-locales';

// ----------------------------------------------------------------------

type Props = {
  children: React.ReactNode;
};

export function LocalizationProvider({ children }: Props) {
  const { currentLang } = useTranslate();
  const isFarsi = currentLang.adapterLocale === 'fa';

  if (isFarsi) {
    return (
      <Provider
        dateAdapter={AdapterDateFnsJalali}
        localeText={{
          // تنظیمات فارسی برای UI
          cancelButtonLabel: 'لغو',
          okButtonLabel: 'تایید',
          clearButtonLabel: 'پاک کردن',
          todayButtonLabel: 'امروز',
          // MUI's faIR bundle translates the "Next" step button as «آینده» (as in
          // *the future*) — it moves from the date step to the time step.
          nextStepButtonLabel: 'بعدی',
          datePickerToolbarTitle: 'انتخاب تاریخ',
          dateTimePickerToolbarTitle: 'انتخاب تاریخ و زمان',
          timePickerToolbarTitle: 'انتخاب زمان',
        }}
      >
        {children}
      </Provider>
    );
  }

  dayjs.locale(currentLang.adapterLocale);

  return (
    <Provider dateAdapter={AdapterDayjs} adapterLocale={currentLang.adapterLocale}>
      {children}
    </Provider>
  );
}
