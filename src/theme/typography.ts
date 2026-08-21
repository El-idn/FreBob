import { TextStyle } from 'react-native';
import { colors } from './colors';

/** Compact hierarchy: bold figures, medium labels, denser body. */
export const typography = {
  hero: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 32,
    letterSpacing: -0.4,
  } satisfies TextStyle,
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 24,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 22,
    letterSpacing: -0.2,
  } satisfies TextStyle,
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    opacity: 0.6,
  } satisfies TextStyle,
  body: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.text,
    lineHeight: 18,
  } satisfies TextStyle,
  caption: {
    fontSize: 11,
    fontWeight: '400',
    color: colors.textMuted,
    lineHeight: 15,
  } satisfies TextStyle,
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 16,
  } satisfies TextStyle,
} as const;
