export const colors = {
  background: '#FAF7F2',
  surface: '#FFFFFF',
  border: '#E7E1D6',
  textPrimary: '#1F2421',
  textSecondary: '#6B7269',
  accent: '#2F6F4E',
  accentMuted: '#E4EEE8',
  danger: '#B3432B',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
} as const;

export const fonts = {
  arabic: 'AmiriQuran-Regular',
} as const;

export type ArabicFontSize = 'small' | 'medium' | 'large';

export const arabicFontSizes: Record<ArabicFontSize, number> = {
  small: 22,
  medium: 28,
  large: 34,
};

export const arabicLineHeights: Record<ArabicFontSize, number> = {
  small: 42,
  medium: 52,
  large: 62,
};
