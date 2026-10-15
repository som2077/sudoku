import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from "react-native";
import { Text } from "../ui/Text";
import { X, Play, Calendar, Flame } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MotionButton } from "../ui/Motion";
import { haptics } from "../../utils/haptics";
import { useGameStore, getDailyDifficulty } from "../../store/useGameStore";
import { useTranslation } from "../../i18n";

interface DailyChallengePopupProps {
  onStart: (dateStr: string) => void;
  visible?: boolean;
  onClose?: () => void;
}

const getLocalDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (dateStr: string, language: string = "en"): string => {
  try {
    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(language || "en", {
      month: "short",
      day: "numeric",
      weekday: "short",
    });
  } catch {
    return dateStr;
  }
};

const DIFFICULTY_THEME: Record<
  string,
  { labelKey: string; color: string; bg: string; border: string }
> = {
  Easy: {
    labelKey: "diff.easy",
    color: "#16A34A",
    bg: "#DCFCE7",
    border: "#BBF7D0",
  },
  Medium: {
    labelKey: "diff.medium",
    color: "#D97706",
    bg: "#FEF3C7",
    border: "#FDE68A",
  },
  Hard: {
    labelKey: "diff.hard",
    color: "#EA580C",
    bg: "#FFEDD5",
    border: "#FED7AA",
  },
  Expert: {
    labelKey: "diff.expert",
    color: "#7C3AED",
    bg: "#F3E8FF",
    border: "#DDD6FE",
  },
  Master: {
    labelKey: "diff.master",
    color: "#2563EB",
    bg: "#DBEAFE",
    border: "#BFDBFE",
  },
};

export function DailyChallengePopup({
  onStart,
  visible: controlledVisible,
  onClose: controlledOnClose,
}: DailyChallengePopupProps) {
  const { t } = useTranslation();
  const {
    lastDailyPopupDate,
    setLastDailyPopupDate,
    dailyChallengesProgress,
    streak = 0,
    settings,
  } = useGameStore();

  const [internalVisible, setInternalVisible] = useState(false);
  const todayStr = getLocalDateString();
  const isVisible =
    controlledVisible !== undefined ? controlledVisible : internalVisible;

  useEffect(() => {
    if (controlledVisible !== undefined) return;

    // Show if we haven't seen it today AND today's challenge isn't already completed
    const todayProgress = dailyChallengesProgress[todayStr] as any;
    if (lastDailyPopupDate !== todayStr && !todayProgress?.completed) {
      // Add slight delay so it doesn't pop up instantly before home screen renders
      const timer = setTimeout(() => {
        setInternalVisible(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [controlledVisible, lastDailyPopupDate, todayStr, dailyChallengesProgress]);

  const handleClose = () => {
    haptics.impactLight();
    setLastDailyPopupDate(todayStr);
    setInternalVisible(false);
    controlledOnClose?.();
  };

  const handleContinue = () => {
    haptics.impactMedium();
    haptics.tapSound();
    setLastDailyPopupDate(todayStr);
    setInternalVisible(false);
    controlledOnClose?.();
    onStart(todayStr);
  };

  const difficulty = getDailyDifficulty(todayStr);
  const diffTheme =
    DIFFICULTY_THEME[difficulty] || DIFFICULTY_THEME.Medium;
  const diffLabel = t(diffTheme.labelKey as any) || difficulty;
  const displayDate = formatDisplayDate(todayStr, settings?.language || "en");

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleClose}
        />

        <View style={styles.card}>
          {/* Close button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            accessibilityLabel="Close"
            accessibilityRole="button"
          >
            <X size={18} color="#64748B" strokeWidth={2.4} />
          </TouchableOpacity>

          {/* 3D Illustration Graphic */}
          <View style={styles.illustrationWrapper}>
            <View style={styles.illustrationGlow} />
            <Image
              source={require("../../../assets/daily-challenge-modal.png")}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>

          {/* Badges Row: Date + Difficulty + Streak */}
          <View style={styles.badgesRow}>
            <View style={styles.dateBadge}>
              <Calendar size={13} color="#2563EB" strokeWidth={2.4} />
              <Text style={styles.dateBadgeText}>{displayDate}</Text>
            </View>

            <View
              style={[
                styles.diffBadge,
                {
                  backgroundColor: diffTheme.bg,
                  borderColor: diffTheme.border,
                },
              ]}
            >
              <View
                style={[styles.diffDot, { backgroundColor: diffTheme.color }]}
              />
              <Text
                style={[styles.diffBadgeText, { color: diffTheme.color }]}
              >
                {diffLabel}
              </Text>
            </View>

            {streak > 0 && (
              <View style={styles.streakBadge}>
                <Flame size={13} color="#EA580C" fill="#EA580C" />
                <Text style={styles.streakBadgeText}>{streak}d</Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.title}>{t("daily.title", "Daily Challenges")}</Text>

          {/* Description */}
          <Text style={styles.body}>
            Play today&apos;s unique Sudoku puzzle, maintain your streak, and earn
            exclusive monthly trophies!
          </Text>

          {/* Play / Continue Button */}
          <MotionButton
            style={styles.actionButton}
            onPress={handleContinue}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={["#2563EB", "#1D4ED8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionButtonText}>
                {t("daily.play", "Play Challenge")}
              </Text>
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
            </LinearGradient>
          </MotionButton>

          {/* Maybe Later dismiss link */}
          <TouchableOpacity
            style={styles.laterButton}
            onPress={handleClose}
            activeOpacity={0.7}
          >
            <Text style={styles.laterButtonText}>Maybe Later</Text>
          </TouchableOpacity>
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
    paddingTop: 28,
    paddingBottom: 20,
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
  illustrationWrapper: {
    width: 170,
    height: 170,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    position: "relative",
  },
  illustrationGlow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#EFF6FF",
  },
  illustration: {
    width: 170,
    height: 170,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  dateBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E40AF",
    letterSpacing: 0.2,
  },
  diffBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  diffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  diffBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FFEDD5",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
  },
  streakBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#EA580C",
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 22,
    paddingHorizontal: 6,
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
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  laterButton: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  laterButtonText: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },
});
