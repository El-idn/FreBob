import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import {
  colors,
  contentPadding,
  MAX_CONTENT_WIDTH,
  spacing,
} from '@/src/theme';

export function PageCanvas({
  children,
  scroll = true,
  style,
  edges = ['top', 'left', 'right'],
  atmosphere = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
  atmosphere?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  const pad = contentPadding(isLarge);

  const inner = (
    <View
      style={[
        styles.canvasInner,
        !scroll && styles.canvasInnerFill,
        pad,
        {
          maxWidth: MAX_CONTENT_WIDTH,
          width: '100%',
          paddingBottom: isLarge ? spacing.xxl : spacing.xxl + 72,
        },
        style,
      ]}>
      {children}
    </View>
  );

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {inner}
    </ScrollView>
  ) : (
    <View style={styles.fill}>{inner}</View>
  );

  return (
    <SafeAreaView style={styles.canvas} edges={edges}>
      {atmosphere ? (
        <View pointerEvents="none" style={styles.atmosphere}>
          <View style={styles.orbPurple} />
          <View style={styles.orbOrange} />
        </View>
      ) : null}
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  canvasInner: { gap: spacing.md, alignSelf: 'center' },
  canvasInnerFill: { flex: 1, gap: 0 },
  atmosphere: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  orbPurple: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -60,
    right: -70,
    backgroundColor: 'rgba(75, 31, 166, 0.1)',
  },
  orbOrange: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    top: 180,
    left: -50,
    backgroundColor: 'rgba(247, 147, 30, 0.1)',
  },
});
