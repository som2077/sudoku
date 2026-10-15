import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  View,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Easing } from "react-native-reanimated";
import { BookOpen, Gamepad2, Brain } from "lucide-react-native";
import { Text } from "../Text";
import SplitText from "../ui/SplitText";
import { Difficulty } from "../../utils/sudokuLogic";
import { haptics } from "../../utils/haptics";
import { useTranslation } from "../../i18n";

const SCREEN_WIDTH = Dimensions.get("window").width;
const TRACK_PADDING = 65;
const DEFAULT_TRACK_WIDTH = Math.max(
  140,
  SCREEN_WIDTH - 48 - TRACK_PADDING * 2,
);

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

interface Step0ExperienceProps {
  experience: Difficulty;
  onSelectExperience: (difficulty: Difficulty) => void;
  onDragChange?: (isDragging: boolean) => void;
}

export function Step0Experience({
  experience,
  onSelectExperience,
  onDragChange,
}: Step0ExperienceProps) {
  const { t } = useTranslation();
  const bubbleScales = [
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
  ];
  const thumbScale = useRef(new Animated.Value(1)).current;
  const trackProgress = useRef(
    new Animated.Value(
      experience === "Easy" ? 0 : experience === "Medium" ? 1 : 2,
    ),
  ).current;

  const actualTrackWidth = useRef(DEFAULT_TRACK_WIDTH);
  const dragStartProgress = useRef(0);

  const difficultyIndex =
    experience === "Easy" ? 0 : experience === "Medium" ? 1 : 2;
  const currentTrackProgress = useRef(difficultyIndex);
  const lastHapticIndex = useRef(difficultyIndex);
  const lastTickIndex = useRef(Math.round(difficultyIndex / 0.2));
  const lastHapticTime = useRef(0);
  const isDraggingTrack = useRef(false);
  const isFromSliderDrag = useRef(false);

  useEffect(() => {
    if (isDraggingTrack.current) return;
    if (isFromSliderDrag.current) {
      isFromSliderDrag.current = false;
      return;
    }
    currentTrackProgress.current = difficultyIndex;
    lastHapticIndex.current = difficultyIndex;
    lastTickIndex.current = Math.round(difficultyIndex / 0.2);
    Animated.spring(trackProgress, {
      toValue: difficultyIndex,
      friction: 7,
      tension: 180,
      useNativeDriver: false,
    }).start();
  }, [difficultyIndex, trackProgress]);

  const triggerHapticFeedback = (progress: number) => {
    const now = Date.now();
    // 10 tactile tick notches across the track (step = 0.2: 0.0, 0.2, 0.4, ... 2.0)
    const tickIndex = Math.round(progress / 0.2);

    if (tickIndex !== lastTickIndex.current) {
      // Smooth 35ms throttle to keep haptics feeling buttery and crisp
      if (now - lastHapticTime.current >= 35) {
        lastTickIndex.current = tickIndex;
        lastHapticTime.current = now;

        if (tickIndex <= 0 || tickIndex >= 10) {
          // Boundary bump when hitting the exact left (0%) or right (100%) track edge
          haptics.impactLight();
        } else {
          // Crisp micro-tick for smooth intermediate movement
          haptics.selection();
        }
      }
    }

    // Check difficulty level change (Beginner, Casual, Expert)
    const nearestIndex = Math.round(progress);
    if (nearestIndex !== lastHapticIndex.current) {
      lastHapticIndex.current = nearestIndex;
      const newDiff: Difficulty =
        nearestIndex === 0 ? "Easy" : nearestIndex === 1 ? "Medium" : "Hard";
      isFromSliderDrag.current = true;
      onSelectExperience(newDiff);
    }
  };

  const finishDrag = () => {
    if (!isDraggingTrack.current) return;
    isDraggingTrack.current = false;
    if (onDragChange) onDragChange(false);

    // Keep the dot EXACTLY where the user moved it (clamped strictly within track bounds)
    const finalProgress = Math.max(
      0,
      Math.min(2, currentTrackProgress.current),
    );
    currentTrackProgress.current = finalProgress;

    // Release haptic tap
    haptics.selection();

    // Only spring the thumb scale back to normal size
    Animated.spring(thumbScale, {
      toValue: 1,
      friction: 6,
      tension: 200,
      useNativeDriver: false,
    }).start();

    const targetIndex = Math.round(finalProgress);
    lastHapticIndex.current = targetIndex;
    const finalDiff: Difficulty =
      targetIndex === 0 ? "Easy" : targetIndex === 1 ? "Medium" : "Hard";
    isFromSliderDrag.current = true;
    onSelectExperience(finalDiff);
  };

  const trackPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (event) => {
        const W = actualTrackWidth.current || DEFAULT_TRACK_WIDTH;
        isDraggingTrack.current = true;
        isFromSliderDrag.current = true;
        if (onDragChange) onDragChange(true);

        // Instant tactile confirmation on grab
        haptics.selection();
        lastHapticTime.current = Date.now();

        Animated.spring(thumbScale, {
          toValue: 1.18,
          friction: 6,
          tension: 220,
          useNativeDriver: false,
        }).start();

        const touchX = event.nativeEvent.locationX;
        const trackX = touchX - TRACK_PADDING;
        const touchProgress = Math.max(0, Math.min(2, (trackX / W) * 2));
        lastTickIndex.current = Math.round(touchProgress / 0.2);

        const distFromCurrent = Math.abs(
          touchProgress - currentTrackProgress.current,
        );
        if (distFromCurrent < 0.35) {
          dragStartProgress.current = currentTrackProgress.current;
        } else {
          dragStartProgress.current = touchProgress;
          currentTrackProgress.current = touchProgress;
          trackProgress.setValue(touchProgress);
          triggerHapticFeedback(touchProgress);
        }
      },
      onPanResponderMove: (_, gestureState) => {
        const W = actualTrackWidth.current || DEFAULT_TRACK_WIDTH;
        if (!isDraggingTrack.current || W <= 0) return;

        isFromSliderDrag.current = true;
        const deltaProgress = (gestureState.dx / W) * 2;
        const nextProgress = Math.max(
          0,
          Math.min(2, dragStartProgress.current + deltaProgress),
        );

        currentTrackProgress.current = nextProgress;
        trackProgress.setValue(nextProgress);

        triggerHapticFeedback(nextProgress);
      },
      onPanResponderRelease: finishDrag,
      onPanResponderTerminate: finishDrag,
    }),
  ).current;

  const animateBubble = (index: number, toValue: number) => {
    Animated.spring(bubbleScales[index], {
      toValue,
      friction: 6,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.stepContainer}>
      <SplitText
        text={t(
          "onboarding.s0Title",
          "How challenging do you want your Sudoku puzzles to be?",
        )}
        splitType="words"
        triggerOnVisible={false}
        delay={40}
        duration={500}
        ease={Easing.out(Easing.cubic)}
        from={{ opacity: 0, translateY: 10 }}
        to={{ opacity: 1, translateY: 0 }}
        fontSize={25}
        fontWeight="800"
        color="#111827"
        lineHeightMultiplier={1.24}
        textAlign="left"
        containerStyle={styles.stepTitleContainer}
      />
      <Text style={styles.stepSubtitle}>
        {t(
          "onboarding.s0Subtitle",
          "Choose a starting level that feels right for your daily practice.",
        )}
      </Text>

      <View style={styles.difficultySelector}>
        <Text style={styles.selectorCaption}>
          {t("onboarding.s0StartingDiff", "Starting difficulty")}
        </Text>
        <Text style={styles.selectorValue}>
          {experience === "Easy"
            ? t("onboarding.s0Beginner", "Beginner")
            : experience === "Medium"
              ? t("onboarding.s0Casual", "Casual")
              : t("onboarding.s0Expert", "Expert")}
        </Text>

        <View style={styles.choiceRow}>
          {/* Option 1: Beginner */}
          <View style={styles.circleItem}>
            <AnimatedTouchableOpacity
              onPress={() => {
                isFromSliderDrag.current = false;
                onSelectExperience("Easy");
              }}
              onPressIn={() => animateBubble(0, 0.94)}
              onPressOut={() => animateBubble(0, 1)}
              style={[
                styles.circleBubble,
                { transform: [{ scale: bubbleScales[0] }] },
                { backgroundColor: "#111827" },
                experience === "Easy" && styles.circleBubbleSelected,
              ]}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ checked: experience === "Easy" }}
              accessibilityLabel={`${t("onboarding.s0Beginner", "Beginner")}, ${t("onboarding.s0BeginnerSub", "Learning rules")}`}
            >
              <BookOpen
                size={30}
                color="#FFFFFF"
                strokeWidth={2.2}
              />
            </AnimatedTouchableOpacity>
            <Text
              style={[
                styles.circleLabel,
                experience === "Easy" && styles.circleLabelSelected,
              ]}
            >
              {t("onboarding.s0Beginner", "Beginner")}
            </Text>
            <Text style={styles.circleSubLabel}>
              {t("onboarding.s0BeginnerSub", "Learning rules")}
            </Text>
          </View>

          {/* Option 2: Casual */}
          <View style={styles.circleItem}>
            <AnimatedTouchableOpacity
              onPress={() => {
                isFromSliderDrag.current = false;
                onSelectExperience("Medium");
              }}
              onPressIn={() => animateBubble(1, 0.94)}
              onPressOut={() => animateBubble(1, 1)}
              style={[
                styles.circleBubble,
                { transform: [{ scale: bubbleScales[1] }] },
                { backgroundColor: "#D9F99D" },
                experience === "Medium" && styles.circleBubbleSelected,
              ]}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ checked: experience === "Medium" }}
              accessibilityLabel={`${t("onboarding.s0Casual", "Casual")}, ${t("onboarding.s0CasualSub", "Play for fun")}`}
            >
              <Gamepad2
                size={32}
                color="#365314"
                strokeWidth={2.2}
              />
            </AnimatedTouchableOpacity>
            <Text
              style={[
                styles.circleLabel,
                experience === "Medium" && styles.circleLabelSelected,
              ]}
            >
              {t("onboarding.s0Casual", "Casual")}
            </Text>
            <Text style={styles.circleSubLabel}>
              {t("onboarding.s0CasualSub", "Play for fun")}
            </Text>
          </View>

          {/* Option 3: Expert */}
          <View style={styles.circleItem}>
            <AnimatedTouchableOpacity
              onPress={() => {
                isFromSliderDrag.current = false;
                onSelectExperience("Hard");
              }}
              onPressIn={() => animateBubble(2, 0.94)}
              onPressOut={() => animateBubble(2, 1)}
              style={[
                styles.circleBubble,
                { transform: [{ scale: bubbleScales[2] }] },
                { backgroundColor: "#FEF08A" },
                experience === "Hard" && styles.circleBubbleSelected,
              ]}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ checked: experience === "Hard" }}
              accessibilityLabel={`${t("onboarding.s0Expert", "Expert")}, ${t("onboarding.s0ExpertSub", "Complex logic")}`}
            >
              <Brain
                size={32}
                color="#713F12"
                strokeWidth={2.2}
              />
            </AnimatedTouchableOpacity>
            <Text
              style={[
                styles.circleLabel,
                experience === "Hard" && styles.circleLabelSelected,
              ]}
            >
              {t("onboarding.s0Expert", "Expert")}
            </Text>
            <Text style={styles.circleSubLabel}>
              {t("onboarding.s0ExpertSub", "Complex logic")}
            </Text>
          </View>
        </View>

        <View
          style={styles.trackTouchArea}
          onLayout={(event) => {
            const containerW = event.nativeEvent.layout.width;
            actualTrackWidth.current = Math.max(
              1,
              containerW - TRACK_PADDING * 2,
            );
          }}
          {...trackPanResponder.panHandlers}
          accessibilityRole="adjustable"
          accessibilityLabel={t(
            "onboarding.s0StartingDiff",
            "Starting difficulty",
          )}
          accessibilityValue={{
            min: 0,
            max: 2,
            now: difficultyIndex,
            text:
              experience === "Easy"
                ? "Beginner"
                : experience === "Medium"
                  ? "Casual"
                  : "Expert",
          }}
        >
          <View
            style={styles.difficultyTrack}
            pointerEvents="none"
            onLayout={(event) => {
              if (event.nativeEvent.layout.width > 0) {
                actualTrackWidth.current = event.nativeEvent.layout.width;
              }
            }}
          >
            {/* Active Volume Bar Fill */}
            <Animated.View
              style={[
                styles.trackActiveFill,
                {
                  width: trackProgress.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: ["0%", "50%", "100%"],
                  }),
                },
              ]}
            />

            {/* Step notch indicators */}
            <View style={[styles.notchDot, styles.notchDotLeft]} />
            <View style={[styles.notchDot, styles.notchDotCenter]} />
            <View style={[styles.notchDot, styles.notchDotRight]} />

            {/* Glossy Draggable Marker Thumb */}
            <Animated.View
              style={[
                styles.trackMarker,
                {
                  left: trackProgress.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: ["0%", "50%", "100%"],
                  }),
                  transform: [{ translateX: -13 }, { scale: thumbScale }],
                },
              ]}
            >
              <View style={styles.trackMarkerInner} />
            </Animated.View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            {experience === "Easy"
              ? t(
                  "onboarding.s0InfoGentle",
                  "You will start with gentle puzzles",
                )
              : experience === "Medium"
                ? t(
                    "onboarding.s0InfoBalanced",
                    "You will start with balanced puzzles",
                  )
                : t(
                    "onboarding.s0InfoChallenging",
                    "You will start with challenging puzzles",
                  )}
          </Text>
          <Text style={styles.infoText}>
            {experience === "Easy"
              ? t(
                  "onboarding.s0InfoGentleDesc",
                  "Perfect for learning the rules and building confidence.",
                )
              : experience === "Medium"
                ? t(
                    "onboarding.s0InfoBalancedDesc",
                    "A thoughtful mix of focus, logic, and satisfying progress.",
                  )
                : t(
                    "onboarding.s0InfoChallengingDesc",
                    "Designed to stretch your logic and sharpen advanced skills.",
                  )}
          </Text>
          <Text style={styles.infoMeta}>
            {t(
              "onboarding.s0InfoAssist",
              "Smart assists will adjust as your skills improve.",
            )}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stepContainer: {
    width: "100%",
    flex: 1,
    minHeight: 500,
    backgroundColor: "transparent",
  },
  stepTitleContainer: {
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 19,
    marginBottom: 0,
  },
  difficultySelector: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 42,
  },
  circleItem: {
    alignItems: "center",
    width: "31%",
  },
  choiceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  selectorCaption: {
    fontSize: 13,
    color: "#111827",
    textAlign: "center",
    marginBottom: -4,
  },
  selectorValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginBottom: 24,
  },
  circleBubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderWidth: 3,
    borderColor: "transparent",
  },
  circleBubbleSelected: {
    borderColor: "#2563EB",
    shadowColor: "#2563EB",
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 7,
  },
  circleLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    marginTop: 7,
  },
  circleLabelSelected: {
    color: "#2563EB",
  },
  circleSubLabel: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 2,
  },
  difficultyTrack: {
    width: "100%",
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    position: "relative",
    justifyContent: "center",
  },
  trackActiveFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#1F2937",
    borderRadius: 4,
  },
  notchDot: {
    position: "absolute",
    top: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
  },
  notchDotLeft: {
    left: 0,
  },
  notchDotCenter: {
    left: "50%",
    transform: [{ translateX: -2 }],
  },
  notchDotRight: {
    right: 0,
  },
  trackTouchArea: {
    width: "100%",
    height: 52,
    justifyContent: "center",
    paddingHorizontal: 65,
  },
  trackMarker: {
    position: "absolute",
    top: -9,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#1F2937",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    shadowColor: "#111827",
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  trackMarkerInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
    opacity: 0.9,
  },
  infoCard: {
    backgroundColor: "#F8F7FC",
    borderRadius: 14,
    padding: 14,
    marginTop: 28,
  },
  infoTitle: {
    fontSize: 13,
    color: "#111827",
    marginBottom: 6,
  },
  infoText: {
    fontSize: 11,
    color: "#6B7280",
    lineHeight: 16,
    marginBottom: 6,
  },
  infoMeta: {
    fontSize: 10,
    color: "#9CA3AF",
  },
});
