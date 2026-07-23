import { colors, spacing } from './colors';

/** ≈ Tailwind max-w-6xl */
export const MAX_CONTENT_WIDTH = 1152;
export const SIDEBAR_WIDTH = 256;
export const AUTH_CARD_MAX = 448;
export const CHAT_PANEL_MAX = 800;

export const contentPadding = (isLarge: boolean) => ({
  paddingHorizontal: isLarge ? spacing.xl : spacing.md,
  paddingVertical: isLarge ? spacing.lg : spacing.md,
});

export const pageCanvasStyle = {
  flexGrow: 1,
  backgroundColor: colors.background,
  minHeight: '100%' as const,
};
