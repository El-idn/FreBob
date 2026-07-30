import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, spacing, typography } from '@/src/theme';

export function SurfaceHeader({
  eyebrow,
  title,
  subtitle,
  right,
  brand = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  /** Compact Bob mark above the title for in-app pages. */
  brand?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  const showEyebrow = Boolean(eyebrow && eyebrow.trim().toLowerCase() !== title.trim().toLowerCase());

  return (
    <View style={styles.header}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {brand ? (
          <View style={styles.brandMark}>
            <BobAvatar size="xs" />
            {showEyebrow ? <Text style={typography.eyebrow}>{eyebrow}</Text> : null}
          </View>
        ) : showEyebrow ? (
          <Text style={typography.eyebrow}>{eyebrow}</Text>
        ) : null}
        <Text
          style={[typography.title, isLarge && { fontSize: 32, lineHeight: 40 }]}
          numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: 4 },
});
