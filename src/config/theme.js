import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');

  const colors = {
    primary: '#F97316',
    primaryDark: '#EA580C',
    secondary: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#06B6D4',
    
    // Light mode colors
    light: {
      background: '#FFFFFF',
      surface: '#F9FAFB',
      card: '#FFFFFF',
      text: '#111827',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      shadow: '#000000',
    },
    
    // Dark mode colors
    dark: {
      background: '#111827',
      surface: '#1F2937',
      card: '#374151',
      text: '#F9FAFB',
      textSecondary: '#D1D5DB',
      border: '#4B5563',
      shadow: '#000000',
    },
  };

  const currentColors = isDarkMode ? colors.dark : colors.light;

  const theme = {
    colors: {
      ...colors,
      ...currentColors,
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    borderRadius: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      xxl: 32,
      round: 9999,
    },
    typography: {
      h1: {
        fontSize: 32,
        fontWeight: '900',
        lineHeight: 40,
      },
      h2: {
        fontSize: 24,
        fontWeight: '800',
        lineHeight: 32,
      },
      h3: {
        fontSize: 20,
        fontWeight: '700',
        lineHeight: 28,
      },
      body1: {
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 24,
      },
      body2: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 20,
      },
      caption: {
        fontSize: 12,
        fontWeight: '500',
        lineHeight: 16,
      },
      overline: {
        fontSize: 10,
        fontWeight: '700',
        lineHeight: 12,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
      },
    },
    shadows: {
      sm: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      },
      md: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
      },
      lg: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 15,
        elevation: 8,
      },
      xl: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.2,
        shadowRadius: 25,
        elevation: 12,
      },
    },
    isDarkMode,
    toggleTheme: () => setIsDarkMode(!isDarkMode),
    setDarkMode: (value) => setIsDarkMode(value),
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

// Export theme object for direct use
export const theme = {
  colors: {
    primary: '#F97316',
    primaryLight: '#FDBA74',
    primaryDark: '#EA580C',
    secondary: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#06B6D4',
    light: '#FFFFFF',
    dark: '#111827',
    gray50: '#F9FAFB',
    gray100: '#F3F4F6',
    gray200: '#E5E7EB',
    gray300: '#D1D5DB',
    gray400: '#9CA3AF',
    gray500: '#6B7280',
    gray600: '#4B5563',
    gray700: '#374151',
    gray800: '#1F2937',
    gray900: '#111827',
  },
};