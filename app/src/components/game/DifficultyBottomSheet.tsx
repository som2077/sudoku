import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronRight,
  Zap,
  Sparkles,
  Target,
  Flame,
  Brain,
  Crown,
  Skull,
  Layers,
  RotateCcw,
} from "lucide-react-native";
import { MotionButton } from "../ui/Motion";
import { Text } from "../ui/Text";
import { Difficulty } from "../../utils/sudokuLogic";
import { useTranslation } from "../../i18n";
import { haptics } from "../../utils/haptics";
import { AppBottomSheet, AppBottomSheetRef } from "../ui/AppBottomSheet";

export type DifficultyBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  onRestart?: () => void;
} & (
  | {
      includeAll: true;
      onSelect: (difficulty: Difficulty | "All") => void;
    }
  | {
      includeAll?: false;
      onSelect: (difficulty: Difficulty) => void;
    }
);

const OPTIONS: Difficulty[] = [
  "Fast",
  "Easy",
  "Medium",
  "Hard",
  "Expert",
  "Master",
  "Extreme",
];

interface DifficultyMeta {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  color: string;
  bg: string;
  border: string;
  descKey: string;
  defaultDesc: string;
  clues: string;
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyMeta> = {
  Fast: {
    icon: Zap,
    color: "#0284C7",
    bg: "#F0F9FF",
    border: "#BAE6FD",
    descKey: "diff.fastDesc",
    defaultDesc: "Fast-paced • Quick solve",
    clues: "~45 clues",
  },
  Easy: {
    icon: Sparkles,
    color: "#16A34A",
    bg: "#F0FDF4",
    border: "#BBF7D0",
    descKey: "diff.easyDesc",
    defaultDesc: "Great for beginners to learn",
    clues: "~41 clues",
  },
  Medium: {
    icon: Target,
    color: "#D97706",
    bg: "#FFFBEB",
    border: "#FDE68A",
    descKey: "diff.mediumDesc",
    defaultDesc: "Balanced deduction & logic",
    clues: "~34 clues",
  },
  Hard: {
    icon: Flame,
    color: "#EA580C",
    bg: "#FFF7ED",
    border: "#FED7AA",
    descKey: "diff.hardDesc",
    defaultDesc: "Advanced grids with fewer clues",
    clues: "~29 clues",
  },
  Expert: {
    icon: Brain,
    color: "#7C3AED",
    bg: "#FAF5FF",
    border: "#E9D5FF",
    descKey: "diff.expertDesc",
    defaultDesc: "Complex candidate markings",
    clues: "~25 clues",
  },
  Master: {
    icon: Crown,
    color: "#2563EB",
    bg: "#EFF6FF",
    border: "#BFDBFE",
    descKey: "diff.masterDesc",
    defaultDesc: "Ultimate challenge for masters",
    clues: "~23 clues",
  },
  Extreme: {
    icon: Skull,
    color: "#DC2626",
    bg: "#FEF2F2",
    border: "#FECACA",
    descKey: "diff.extremeDesc",
    defaultDesc: "Maximum difficulty • 21 clues",
    clues: "~21 clues",
  },
};

const ALL_CONFIG = {
  icon: Layers,
  color: "#475569",
  bg: "#F8FAFC",
  border: "#E2E8F0",
  clues: "All",
  desc: "Combined statistics across all levels",
};

export function DifficultyBottomSheet(props: DifficultyBottomSheetProps) {
  const {
    visible,
    onClose,
    onRestart,
    includeAll = false,
  } = props;
  const onSelect = props.onSelect as (diff: Difficulty | "All") => void;
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<AppBottomSheetRef>(null);

  const getDifficultyTitle = (diff: Difficulty | "All") => {
    switch (diff) {
      case "All":
        return t("home.all", "All");
      case "Fast":
        return t("diff.fast" as any, "Fast");
      case "Easy":
        return t("diff.easy", "Easy");
      case "Medium":
        return t("diff.medium", "Medium");
      case "Hard":
        return t("diff.hard", "Hard");
      case "Expert":
        return t("diff.expert", "Expert");
      case "Master":
        return t("diff.master", "Master");
      case "Extreme":
        return t("diff.extreme" as any, "Extreme");
      default:
        return diff;
    }
  };

  const handleSelect = (diff: Difficulty | "All") => {
    haptics.selection();
    if (sheetRef.current) {
      sheetRef.current.close(() => {
        onSelect(diff);
      });
    } else {
      onSelect(diff);
      onClose();
    }
  };

  const handleRestart = () => {
    haptics.impactLight();
    if (onRestart) {
      if (sheetRef.current) {
        sheetRef.current.close(() => {
          onRestart();
        });
      } else {
        onRestart();
        onClose();
      }
    }
  };

  const snapHeight = Math.min(
    height * 0.9,
    (includeAll ? 630 : 570) + (onRestart ? 60 : 0),
  );

  return (
    <AppBottomSheet
      ref={sheetRef}
      visible={visible}
      onClose={onClose}
      enableContentDrag={true}
      snapHeight={snapHeight}
      sheetStyle={styles.sheet}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>{t("diff.selectTitle", "Select Difficulty")}</Text>
          <Text style={styles.subheading}>
            Choose your challenge level to begin
          </Text>
        </View>

        {/* Options List */}
        <ScrollView
          style={{
            maxHeight: Math.max(200, height * 0.78 - insets.bottom - 90),
          }}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          {includeAll && (
            <MotionButton
              activeOpacity={0.7}
              onPress={() => handleSelect("All")}
              accessibilityRole="button"
              accessibilityLabel="Select All difficulties"
              style={styles.card}
            >
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: ALL_CONFIG.bg,
                    borderColor: ALL_CONFIG.border,
                  },
                ]}
              >
                <Layers size={20} color={ALL_CONFIG.color} strokeWidth={2.4} />
              </View>

              <View style={styles.infoCol}>
                <View style={styles.titleRow}>
                  <Text style={styles.cardTitle}>{getDifficultyTitle("All")}</Text>
                  <View style={[styles.cluesBadge, { backgroundColor: ALL_CONFIG.bg }]}>
                    <Text style={[styles.cluesText, { color: ALL_CONFIG.color }]}>
                      {ALL_CONFIG.clues}
                    </Text>
                  </View>
                </View>
                <Text style={styles.cardDesc} numberOfLines={1}>
                  {ALL_CONFIG.desc}
                </Text>
              </View>

              <ChevronRight size={18} color="#94A3B8" strokeWidth={2.2} />
            </MotionButton>
          )}

          {OPTIONS.map((difficulty, index) => {
            const meta = DIFFICULTY_CONFIG[difficulty];
            const IconComponent = meta.icon;

            return (
              <MotionButton
                key={difficulty}
                activeOpacity={0.7}
                onPress={() => handleSelect(difficulty)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${difficulty} difficulty`}
                style={styles.card}
              >
                {/* Themed Icon Badge */}
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: meta.bg,
                      borderColor: meta.border,
                    },
                  ]}
                >
                  <IconComponent size={20} color={meta.color} strokeWidth={2.4} />
                </View>

                {/* Difficulty Details */}
                <View style={styles.infoCol}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle}>{getDifficultyTitle(difficulty)}</Text>
                    <View style={[styles.cluesBadge, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.cluesText, { color: meta.color }]}>
                        {meta.clues}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardDesc} numberOfLines={1}>
                    {t(meta.descKey as any, meta.defaultDesc)}
                  </Text>
                </View>

                {/* Signal Bars & Arrow */}
                <View style={styles.rightSection}>
                  <View
                    style={styles.levelBars}
                    importantForAccessibility="no-hide-descendants"
                    accessibilityElementsHidden
                  >
                    {OPTIONS.map((_, bar) => (
                      <View
                        key={bar}
                        style={[
                          styles.bar,
                          {
                            height: 5 + bar * 2,
                            backgroundColor: bar <= index ? meta.color : "#E2E8F0",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <ChevronRight size={18} color="#94A3B8" strokeWidth={2.2} />
                </View>
              </MotionButton>
            );
          })}

          {onRestart && (
            <MotionButton
              activeOpacity={0.7}
              onPress={handleRestart}
              style={styles.restartCard}
            >
              <RotateCcw size={18} color="#DC2626" strokeWidth={2.4} />
              <Text style={styles.restartText}>Restart Current Board</Text>
            </MotionButton>
          )}
        </ScrollView>
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 6,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 20,
  },
  container: {
    width: "100%",
  },
  header: {
    alignItems: "center",
    marginBottom: 12,
    paddingTop: 2,
  },
  heading: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  subheading: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
  },
  scrollContent: {
    paddingBottom: 24,
    gap: 8,
  },
  card: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoCol: {
    flex: 1,
    justifyContent: "center",
    marginRight: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  cluesBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cluesText: {
    fontSize: 11,
    fontWeight: "700",
  },
  cardDesc: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 2,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  levelBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2.5,
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
  restartCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    paddingVertical: 13,
    marginTop: 6,
  },
  restartText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#DC2626",
  },
});
