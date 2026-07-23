import { useWindowDimensions } from 'react-native';

/** Matches Tailwind `lg` used by frebob-ai-buddy AppShell. */
export const LG = 1024;
export const SM = 640;

export function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isLarge: width >= LG,
    isSmall: width < LG,
    isNarrow: width < SM,
  };
}
