// src/themes/index.ts
import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#FF6B35', // CookMate brand color
    accent: '#4ECDC4',
    background: '#FFFFFF',
    surface: '#F8F9FA',
    error: '#FF5252',
    text: '#2D3436',
    disabled: '#A0A0A0',
    placeholder: '#6C757D',
    backdrop: 'rgba(0, 0, 0, 0.5)',
  },
};

export const colors = {
  primary: '#FF6B35',
  secondary: '#4ECDC4',
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  dark: '#2D3436',
  light: '#F8F9FA',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#6C757D',
  splashBackground: '#FFF6E6'
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: 'bold' as const, fontFamily: 'Poppins' },
  h2: { fontSize: 24, fontWeight: 'bold' as const, fontFamily: 'Poppins' },
  h3: { fontSize: 20, fontWeight: 'bold' as const, fontFamily: 'Poppins' },
  body: { fontSize: 16, fontWeight: 'normal' as const, fontFamily: 'Poppins' },
  caption: { fontSize: 12, fontWeight: 'normal' as const, fontFamily: 'Poppins' },
};