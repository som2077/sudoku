import React, { useState, useRef } from "react";
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Animated,
  PanResponder,
} from "react-native";
import { Text } from "../ui/Text";
import { X, ChevronRight, Check } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MotionButton } from "../ui/Motion";
import { haptics } from "../../utils/haptics";
import { useTranslation } from "../../i18n";

interface DailyWelcomeModalProps {
  visible: boolean;
  onClose: () => void;
}

const STAR_IMAGE = require("../../../assets/daily-welcome-star.png");
const TROPHY_IMAGE = require("../../../assets/daily-welcome-trophy.png");

export function DailyWelcomeModal({ visible, onClose }: DailyWelcomeModalProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState<0 | 1>(0);

  // Animation values for smooth slide + fade between steps
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const animateToStep = (newStep: 0 | 1) => {
    if (newStep === step) return;
    const direction = newStep > step ? 1 : -1;

    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -direction * 30,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(newStep);
      slideAnim.setValue(direction * 30);
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleNext = () => {
    if (step === 0) {
      haptics.impactLight();
      animateToStep(1);
    } else {
      haptics.success();
      onClose();
    }
  };

  const handleDismiss = () => {
    haptics.impactLight();
    onClose();
  };

  // Swipe gesture support
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 30,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -40 && step === 0) {
          haptics.impactLight();
          animateToStep(1);
        } else if (gestureState.dx > 40 && step === 1) {
          haptics.impactLight();
          animateToStep(0);
        }
      },
    }),
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleDismiss}
        />

        <View style={styles.card} {...panResponder.panHandlers}>
          {/* Top-Right Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleDismiss}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            accessibilityLabel="Close"
            accessibilityRole="button"
          >
            <X size={18} color="#64748B" strokeWidth={2.4} />
          </TouchableOpacity>

          {/* Animated Slide Content */}
          <Animated.View
            style={[
              styles.contentContainer,
              {
                opacity: opacityAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            {/* Title */}
            <Text style={styles.title}>
              {t("daily.welcomeTitle", "Welcome to\nDaily Challenges")}
            </Text>

            {/* 3D Illustration Graphic */}
            <View style={styles.illustrationWrapper}>
              <View
                style={[
                  styles.illustrationHalo,
                  step === 0 ? styles.starHalo : styles.trophyHalo,
                ]}
              />
              <Image
                source={step === 0 ? STAR_IMAGE : TROPHY_IMAGE}
                style={styles.illustration}
                resizeMode="contain"
              />
            </View>

            {/* Description Body */}
            <Text style={styles.body}>
              {step === 0
                ? t(
                    "daily.welcomeStep1Desc",
                    "Complete daily challenges every day and win gold stars!",
                  )
                : t(
                    "daily.welcomeStep2Desc",
                    "Collect all stars for a given month and win a unique monthly trophy!",
                  )}
            </Text>
          </Animated.View>

          {/* Dot / Pill Indicators */}
          <View style={styles.dotsRow}>
            <TouchableOpacity
              onPress={() => animateToStep(0)}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View
                style={[
                  styles.dot,
                  step === 0 ? styles.activePill : styles.inactiveDot,
                ]}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => animateToStep(1)}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View
                style={[
                  styles.dot,
                  step === 1 ? styles.activePill : styles.inactiveDot,
                ]}
              />
            </TouchableOpacity>
          </View>

          {/* Action CTA Button */}
          <MotionButton
            style={styles.actionButton}
            onPress={handleNext}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={["#2563EB", "#1D4ED8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionButtonText}>
                {step === 0
                  ? t("onboarding.continue", "Continue")
                  : t("game.ok", "OK")}
              </Text>
              {step === 0 ? (
                <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
              ) : (
                <Check size={18} color="#FFFFFF" strokeWidth={2.6} />
              )}
            </LinearGradient>
          </MotionButton>
        </View>
      </View>
    </Modal>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 44, 360);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: CARD_WIDTH,
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 28,
    elevation: 16,
    borderWidth: 1,
    borderColor: "rgba(226, 232, 240, 0.8)",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: {
    width: "100%",
    alignItems: "center",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    letterSpacing: -0.4,
    lineHeight: 31,
    marginBottom: 14,
  },
  illustrationWrapper: {
    width: 190,
    height: 190,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
    position: "relative",
  },
  illustrationHalo: {
    position: "absolute",
    width: 155,
    height: 155,
    borderRadius: 78,
  },
  starHalo: {
    backgroundColor: "#FEF3C7", // Soft warm gold halo
  },
  trophyHalo: {
    backgroundColor: "#EFF6FF", // Soft cool royal blue halo
  },
  illustration: {
    width: 175,
    height: 175,
  },
  body: {
    fontSize: 15,
    fontWeight: "500",
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
    marginVertical: 12,
    paddingHorizontal: 10,
    minHeight: 44, // Keep card height consistent between steps
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 22,
    marginTop: 6,
  },
  dot: {
    height: 7,
  },
  activePill: {
    width: 22,
    borderRadius: 4,
    backgroundColor: "#2563EB",
  },
  inactiveDot: {
    width: 7,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
  },
  actionButton: {
    width: "100%",
    borderRadius: 20,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  actionGradient: {
    width: "100%",
    height: 52,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
