import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

export function Enter({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} style={style}>
      {children}
    </Animated.View>
  );
}

export function EnterFade({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeIn.delay(delay).duration(420)} style={style}>
      {children}
    </Animated.View>
  );
}

export function EnterUp({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(360)} style={style}>
      {children}
    </Animated.View>
  );
}
