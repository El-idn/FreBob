import { TextStyle } from 'react-native';
import { colors } from './colors';

export const typography = {
  hero: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 40,
    letterSpacing: -0.64,
  } satisfies TextStyle,
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 34,
    letterSpacing: -0.5,
  } satisfies TextStyle,
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 26,
    letterSpacing: -0.2,
  } satisfies TextStyle,
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    opacity: 0.6,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.text,
    lineHeight: 24,
  } satisfies TextStyle,
  caption: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.textMuted,
    lineHeight: 18,
  } satisfies TextStyle,
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 20,
  } satisfies TextStyle,
} as const;
