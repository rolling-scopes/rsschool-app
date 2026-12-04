import { createContext, ReactNode, useEffect, useSyncExternalStore } from 'react';
import { ConfigProvider, theme } from 'antd';

enum AppTheme {
  Light = 'light',
  Dark = 'dark',
}

type ThemeProviderType = {
  theme: AppTheme;
  themeChange: (theme: AppTheme) => void;
  autoTheme: boolean;
  changeAutoTheme: () => void;
};

const ThemeContext = createContext<ThemeProviderType>({
  theme: AppTheme.Light,
  themeChange: () => {},
  autoTheme: true,
  changeAutoTheme: () => {},
});

const mediaQuery = '(prefers-color-scheme: dark)';
const themeChanged = 'app-theme-change';

function getPreference() {
  const value = localStorage.getItem('app-theme');
  return value === AppTheme.Light || value === AppTheme.Dark ? value : null;
}

function subscribe(listener: () => void) {
  const media = window.matchMedia(mediaQuery);
  media.addEventListener('change', listener);
  window.addEventListener('storage', listener);
  window.addEventListener(themeChanged, listener);
  return () => {
    media.removeEventListener('change', listener);
    window.removeEventListener('storage', listener);
    window.removeEventListener(themeChanged, listener);
  };
}

function getSystemTheme() {
  return window.matchMedia(mediaQuery).matches ? AppTheme.Dark : AppTheme.Light;
}

function toggleAppTheme(theme: AppTheme) {
  localStorage.setItem('app-theme', theme);
  window.dispatchEvent(new Event(themeChanged));
}

const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const preference = useSyncExternalStore(subscribe, getPreference, () => null);
  const systemTheme = useSyncExternalStore(subscribe, getSystemTheme, () => AppTheme.Light);
  const appTheme = preference ?? systemTheme;
  const auto = preference === null;

  function toggleAutoTheme() {
    if (auto) {
      toggleAppTheme(appTheme);
    } else {
      localStorage.removeItem('app-theme');
      window.dispatchEvent(new Event(themeChanged));
    }
  }

  useEffect(() => {
    document.body.classList.remove(AppTheme.Light, AppTheme.Dark);
    document.body.classList.add(appTheme);
    if (auto && localStorage.getItem('app-theme') !== null) {
      localStorage.removeItem('app-theme');
    }
  }, [appTheme, auto]);

  const lightTheme = {
    // Link color variants
    colorLink: '#4466b3',
    colorLinkHover: '#006bff',
  };

  const darkTheme = {
    // Text
    colorTextBase: '#ffffff',
    colorText: '#ffffff',
    colorTextSecondary: '#bfffffff',
    colorTextLabel: '#c2d8d8',
    colorTextDescription: '#b5ccfb',
    colorTextPlaceholder: '#6c9cdf',
    colorTextDisabled: '#546883',

    // Link color variants
    colorLink: '#5897ee',
    colorLinkHover: '#9fc2f3',

    // Background
    colorBgContainer: '#151515',
    colorBgContainerDisabled: '#142525ff',

    // Border
    colorBorder: '#434343',
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: appTheme,
        themeChange: toggleAppTheme,
        autoTheme: auto,
        changeAutoTheme: toggleAutoTheme,
      }}
    >
      <ConfigProvider
        theme={{
          token: appTheme === AppTheme.Dark ? darkTheme : lightTheme,
          algorithm: appTheme === AppTheme.Dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

export { ThemeContext, ThemeProvider, AppTheme };
