export const Colors = {
  primary: '#F59E0B',
  primaryLight: '#FEF3C7',
  primaryDark: '#D97706',
  onPrimary: '#0F172A',
  secondary: '#FBBF24',
  accent: '#8B5CF6',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',
  foreground: '#0F172A',
  foregroundSecondary: '#475569',
  foregroundMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  destructive: '#EF4444',
  destructiveLight: '#FEF2F2',
  success: '#22C55E',
  successLight: '#F0FDF4',
  warning: '#F97316',
  warningLight: '#FFF7ED',
  info: '#3B82F6',
  infoLight: '#EFF6FF',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  hero: 40,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};
