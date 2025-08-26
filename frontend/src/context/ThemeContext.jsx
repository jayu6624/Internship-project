import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    applyThemeStyles(savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    applyThemeStyles(newTheme);
  };

  const applyThemeStyles = (currentTheme) => {
    const root = document.documentElement;
    if (currentTheme === 'dark') {
      root.style.setProperty('--background-color', '#2a1a3d');
      root.style.setProperty('--navbar-bg', 'linear-gradient(to right, #4b2e7a, #2a1a3d)');
      root.style.setProperty('--sidebar-bg', '#3c2f5a');
      root.style.setProperty('--text-color', '#ffffff');
      root.style.setProperty('--accent-color', '#a56eff');
      root.style.setProperty('--border-color', 'rgba(255, 255, 255, 0.1)');
    } else {
      root.style.setProperty('--background-color', '#ffffff');
      root.style.setProperty('--navbar-bg', 'linear-gradient(to right, #6b48ff, #8e5cff)');
      root.style.setProperty('--sidebar-bg', '#f0e7ff');
      root.style.setProperty('--text-color', '#2a1a3d');
      root.style.setProperty('--accent-color', '#6b48ff');
      root.style.setProperty('--border-color', 'rgba(42, 26, 61, 0.1)');
    }
  };

  const value = {
    theme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};