import { ReactNode } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Wordmark } from '@/src/components/brand/Wordmark';
import { BobAvatar } from '@/src/components/brand/BobAvatar';
import { DemoModeBanner } from '@/src/components/demo/DemoModeBanner';
import { GuidedTour } from '@/src/components/tour/GuidedTour';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, SIDEBAR_WIDTH, spacing } from '@/src/theme';

type IconName = keyof typeof Ionicons.glyphMap;

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  highlight?: boolean;
};

const mobileNav: NavItem[] = [
  { href: '/(app)/dashboard', label: 'Home', icon: 'home-outline' },
  { href: '/(app)/ai-assistant', label: 'Bob', icon: 'chatbubbles-outline' },
  { href: '/(app)/add-record', label: 'Add', icon: 'add', highlight: true },
  { href: '/(app)/inventory', label: 'Inventory', icon: 'cube-outline' },
  { href: '/(app)/reports', label: 'Reports', icon: 'bar-chart-outline' },
];

const desktopNav: NavItem[] = [
  { href: '/(app)/dashboard', label: 'Dashboard', icon: 'grid-outline' },
  { href: '/(app)/business-memory', label: 'Business Memory', icon: 'library-outline' },
  { href: '/(app)/ai-assistant', label: 'AI Assistant', icon: 'chatbubbles-outline' },
  { href: '/(app)/inventory', label: 'Inventory', icon: 'cube-outline' },
  { href: '/(app)/orders', label: 'Orders', icon: 'cart-outline' },
  { href: '/(app)/customers', label: 'Customers', icon: 'people-outline' },
  { href: '/(app)/scanner', label: 'Scanner', icon: 'scan-outline' },
  { href: '/(app)/reports', label: 'Reports', icon: 'bar-chart-outline' },
  { href: '/(app)/notifications', label: 'Notifications', icon: 'notifications-outline' },
  { href: '/(app)/settings', label: 'Settings', icon: 'settings-outline' },
  { href: '/(app)/profile', label: 'Profile', icon: 'person-outline' },
];

function pathMatches(pathname: string, href: string) {
  const leaf = href.replace('/(app)/', '');
  return (
    pathname.includes(`/(app)/${leaf}`) ||
    pathname.endsWith(`/${leaf}`) ||
    pathname.includes(`/${leaf}/`)
  );
}

function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const startTour = useAppStore((s) => s.startTour);
  const enterDemo = useAppStore((s) => s.enterDemo);
  const demoMode = useAppStore((s) => s.demoMode);

  return (
    <View style={styles.sidebar}>
      <View style={styles.sidebarBrand}>
        <BobAvatar size="xs" />
        <Wordmark size={20} />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.sidebarNav}>
        {desktopNav.map((item) => {
          const active = pathMatches(pathname, item.href);
          return (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as never)}
              style={[styles.sideLink, active && styles.sideLinkActive]}>
              <Ionicons
                name={item.icon}
                size={16}
                color={active ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.sideLinkText, active && styles.sideLinkTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.help}>
        <Text style={styles.helpTitle}>Help</Text>
        <Pressable style={styles.sideLink} onPress={startTour}>
          <Ionicons name="play-circle-outline" size={16} color={colors.textMuted} />
          <Text style={styles.sideLinkText}>Start Product Tour</Text>
        </Pressable>
        {!demoMode ? (
          <Pressable
            style={styles.sideLink}
            onPress={() => {
              enterDemo();
              router.replace('/(app)/dashboard');
            }}>
            <Ionicons name="sparkles-outline" size={16} color={colors.textMuted} />
            <Text style={styles.sideLinkText}>Enter Demo</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={styles.sideLink}
          onPress={() => Linking.openURL('mailto:support@frebob.app')}>
          <Ionicons name="help-circle-outline" size={16} color={colors.textMuted} />
          <Text style={styles.sideLinkText}>Help Centre</Text>
        </Pressable>
      </View>
    </View>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SafeAreaView edges={['bottom']} style={styles.bottomSafe}>
      <View style={styles.bottomNav}>
        {mobileNav.map((item) => {
          const active = pathMatches(pathname, item.href);
          if (item.highlight) {
            return (
              <Pressable
                key={item.href}
                onPress={() => router.push(item.href as never)}
                style={styles.fabWrap}
                accessibilityLabel={item.label}>
                <View style={styles.fab}>
                  <Ionicons name="add" size={26} color={colors.white} />
                </View>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as never)}
              style={styles.tabItem}
              accessibilityLabel={item.label}>
              <Ionicons
                name={item.icon}
                size={22}
                color={active ? colors.primary : colors.textSubtle}
              />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { isLarge } = useBreakpoint();

  return (
    <View style={styles.root}>
      {isLarge ? <Sidebar /> : null}
      <View style={[styles.main, isLarge && { marginLeft: SIDEBAR_WIDTH }]}>
        <DemoModeBanner />
        {children}
      </View>
      {!isLarge ? <BottomNav /> : null}
      <GuidedTour />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  main: { flex: 1 },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: colors.surface,
    borderRightWidth: 1.5,
    borderRightColor: 'rgba(75, 31, 166, 0.16)',
    zIndex: 20,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 2, height: 0 },
    elevation: 4,
  },
  sidebarBrand: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(75, 31, 166, 0.14)',
  },
  sidebarNav: { padding: 12, gap: 4 },
  sideLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sideLinkActive: {
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  sideLinkText: { fontSize: 14, color: colors.textMuted },
  sideLinkTextActive: { color: colors.primary, fontWeight: '700' },
  help: {
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(75, 31, 166, 0.12)',
    padding: 12,
    gap: 4,
  },
  helpTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  bottomSafe: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(75, 31, 166, 0.18)',
    zIndex: 30,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  bottomNav: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: { fontSize: 11, color: colors.textSubtle, fontWeight: '600' },
  tabLabelActive: { color: colors.primary, fontWeight: '700' },
  fabWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
});
