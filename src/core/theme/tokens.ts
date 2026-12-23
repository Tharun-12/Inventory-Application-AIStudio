/**
 * Portable design tokens structured to map 1:1 to a React Native StyleSheet theme.
 */
export const themeTokens = {
  colors: {
    primary: '#1E3A8A',       // Deep Indigo
    primaryBright: '#2563EB', // Interactive Indigo/Blue
    primarySoft: '#EFF6FF',
    canvas: '#F4F6FA',        // Light cool neutral background (60%)
    surface: '#FFFFFF',       // Crisp white surfaces (30%)
    surfaceMuted: '#F8FAFC',
    border: '#E2E8F0',
    borderSubtle: '#EEF2F6',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    success: '#15803D',
    successSoft: '#F0FDF4',
    warning: '#B45309',
    warningSoft: '#FFFBEB',
    danger: '#B91C1C',
    dangerSoft: '#FEF2F2',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  typography: {
    display: 'Plus Jakarta Sans',
    body: 'DM Sans',
    mono: 'JetBrains Mono',
  },
} as const;
