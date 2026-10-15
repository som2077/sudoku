import React, { useEffect, useMemo } from "react";
import { TouchableOpacity, TouchableOpacityProps, ViewProps } from "react-native";
import Animated, {
  cancelAnimation,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

/** Shared press feedback without changing the surrounding layout. */
export function MotionButton({
  style,
  children,
  onPressIn,
  onPressOut,
  disabled,
  activeOpacity = 0.8,
  accessibilityRole = "button",
  ...props
}: TouchableOpacityProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    if (disabled) {
      cancelAnimation(scale);
      scale.value = 1;
    }
    return () => cancelAnimation(scale);
  }, [disabled, scale]);

  return (
    <AnimatedTouchable
      {...props}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      activeOpacity={activeOpacity}
      style={[style, animatedStyle]}
      onPressIn={(event) => {
        scale.value = withTiming(0.97, { duration: 90, reduceMotion: ReduceMotion.System });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1, {
          damping: 18,
          stiffness: 320,
          mass: 0.5,
          reduceMotion: ReduceMotion.System,
        });
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedTouchable>
  );
}

/** Brief one-time reveal. Content is never delayed by more than 120 ms. */
export function Reveal({ delay = 0, ...props }: ViewProps & { delay?: number }) {
  const entering = useMemo(
    () => FadeInDown.duration(240)
      .delay(Math.min(delay, 120))
      .withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })
      .reduceMotion(ReduceMotion.System),
    [delay],
  );
  return <Animated.View {...props} entering={entering} />;
}
