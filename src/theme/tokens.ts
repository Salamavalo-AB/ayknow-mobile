export const colors = {
  primary: '#4A90D9',
  primaryDark: '#357ABD',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textLight: '#FFFFFF',
  error: '#D9534F',
  success: '#5CB85C',
  warning: '#F0AD4E',
  border: '#DDDDDD',
  disabled: '#CCCCCC',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const fontSize = {
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 48,
} as const;

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};
