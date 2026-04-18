import 'dayjs/locale/fa';
import 'dayjs/locale/en';

import dayjs from 'dayjs';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { AdapterDateFnsJalali } from '@mui/x-date-pickers/AdapterDateFnsJalali';
import { LocalizationProvider as Provider } from '@mui/x-date-pickers/LocalizationProvider';

import { useTranslate } from './use-locales';

// ----------------------------------------------------------------------

type LocalizationProviderProps = {
  children: React.ReactNode;
};

export const LocalizationProvider: React.FC<LocalizationProviderProps> = ({ children }) => {
  const { currentLang } = useTranslate();
  const isFarsi = currentLang.adapterLocale === 'fa';

  if (isFarsi) {
    return <Provider dateAdapter={AdapterDateFnsJalali}>{children}</Provider>;
  }

  dayjs.locale(currentLang.adapterLocale);

  return (
    <Provider dateAdapter={AdapterDayjs} adapterLocale={currentLang.adapterLocale}>
      {children}
    </Provider>
  );
};
