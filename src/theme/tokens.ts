/**
 * KAGE COMPANION Design Tokens
 * Exact visual identity preserved from desktop src/renderer/shared/styles/theme.css
 */

export const Colors = {
  bgDeep: '#070709',
  bgCard: '#0f0f14',
  bgCardHover: '#171720',
  bgInput: '#14141a',

  redPrimary: '#ff1a2b',
  redCrimson: '#d1001f',
  redDeep: '#6e000e',
  redGlow: 'rgba(255, 26, 43, 0.4)',
  redSubtle: 'rgba(255, 26, 43, 0.12)',
  redBorder: 'rgba(255, 26, 43, 0.3)',

  purpleSubtle: 'rgba(138, 43, 226, 0.12)',
  purpleAccent: '#9b59b6',

  textPrimary: '#f5f5fa',
  textSecondary: '#a2a2b3',
  textMuted: '#5e5e6e',

  borderSubtle: '#242430',
  borderHover: '#3b3b4d',
  borderFocus: '#ff1a2b',

  greenBg: 'rgba(46, 204, 113, 0.15)',
  greenText: '#2ecc71',
  greenBorder: 'rgba(46, 204, 113, 0.3)',

  dangerBg: '#260a0d',
  dangerBorder: '#59161c',
  dangerText: '#ff6b77',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const Typography = {
  display: { fontSize: 28, fontWeight: '700' as const, letterSpacing: 1.5, color: Colors.textPrimary },
  title: { fontSize: 20, fontWeight: '700' as const, letterSpacing: 0.5, color: Colors.textPrimary },
  subtitle: { fontSize: 15, fontWeight: '600' as const, color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400' as const, color: Colors.textPrimary, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '500' as const, color: Colors.textSecondary },
  badge: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.6 },
} as const;
