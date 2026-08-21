import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

/** Soft settle — gentle start and finish. */
const softEase = Easing.inOut(Easing.cubic);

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
    <Animated.View
      entering={FadeInDown.delay(delay).duration(520).easing(softEase)}
      style={style}>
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
    <Animated.View
      entering={FadeIn.delay(delay).duration(560).easing(softEase)}
      style={style}>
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
    <Animated.View
      entering={FadeInUp.delay(delay).duration(500).easing(softEase)}
      style={style}>
      {children}
    </Animated.View>
  );
}
