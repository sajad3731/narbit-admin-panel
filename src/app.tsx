import '@/global.css';

import { useEffect } from 'react';

import { usePathname } from '@/routes/hooks';

import { LocalizationProvider } from '@/locales';
import { themeConfig, ThemeProvider } from '@/theme';
import { I18nProvider } from '@/locales/i18n-provider';

import { Snackbar } from '@/components/snackbar';
import { ProgressBar } from '@/components/progress-bar';
import { MotionLazy } from '@/components/animate/motion-lazy';
import { defaultSettings, SettingsProvider } from '@/components/settings';

import { AuthProvider as KeycloakAuthProvider } from '@/auth/provider/auth-provider';

import { IS_DEMO } from '@/demo/config';
import { DemoAuthProvider } from '@/demo/auth-provider';

// ----------------------------------------------------------------------

const AuthProvider = IS_DEMO ? DemoAuthProvider : KeycloakAuthProvider;

type AppProps = {
  children: React.ReactNode;
};

export default function App({ children }: AppProps) {
  useScrollToTop();

  return (
    <I18nProvider>
      <AuthProvider>
        <SettingsProvider defaultSettings={defaultSettings}>
          <LocalizationProvider>
            <ThemeProvider
              modeStorageKey={themeConfig.modeStorageKey}
              defaultMode={themeConfig.defaultMode}
            >
              <MotionLazy>
                <Snackbar />
                <ProgressBar />
                {/* <SettingsDrawer defaultSettings={defaultSettings} /> */}
                {children}
              </MotionLazy>
            </ThemeProvider>
          </LocalizationProvider>
        </SettingsProvider>
      </AuthProvider>
    </I18nProvider>
  );
}

// ----------------------------------------------------------------------

function useScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
