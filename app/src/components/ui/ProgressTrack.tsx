import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

export function ProgressTrack({ value, label }: { value: number; label: string }) {
  const progress = useSharedValue(0);
  const clamped = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  useEffect(() => {
    progress.value = withTiming(clamped, { duration: 320, reduceMotion: ReduceMotion.System });
    return () => cancelAnimation(progress);
  }, [clamped, progress]);
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));

  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}>
      <Animated.View style={[styles.fill, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 4, backgroundColor: "#DBEAFE", overflow: "hidden" },
  fill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "#3B82F6", borderRadius: 4, transformOrigin: "left center" },
});
