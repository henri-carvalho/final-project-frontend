import React, { createContext, useContext, useEffect, useState } from 'react';
import { themes } from '../theme';

const ThemeContext = createContext();

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProviderCustom({ children }) {
  const [themeName, setThemeName] = useState(() => localStorage.getItem('theme') || 'dark');
  const theme = themes[themeName];

  useEffect(() => {
    document.body.style.background = theme.background;
    document.body.style.color = theme.color;
    localStorage.setItem('theme', themeName);
  }, [theme, themeName]);

  return (
    <ThemeContext.Provider value={{ theme, themeName, setThemeName }}>
      {children}
    </ThemeContext.Provider>
  );
}
