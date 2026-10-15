import React, { useRef } from "react";
import { Animated, View, TouchableOpacity, StyleSheet } from "react-native";
import { Easing } from "react-native-reanimated";
import { Target, Heart, Flame, Trophy, Check } from "lucide-react-native";
import { Text } from "../Text";
import SplitText from "../ui/SplitText";
import { useTranslation } from "../../i18n";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

interface Step2PrimaryGoalProps {
  goal: string;
  onSelectGoal: (goalId: string) => void;
}

export function Step2PrimaryGoal({
  goal,
  onSelectGoal,
}: Step2PrimaryGoalProps) {
  const { t } = useTranslation();
  const goalItems = [
    {
      id: "focus",
      title: t("onboarding.goalFocusTitle", "Sharpen Focus & Memory"),
      desc: t(
        "onboarding.goalFocusDesc",
        "Boost mental agility and cognitive alertness daily.",
      ),
      icon: <Target size={24} color="#2563EB" strokeWidth={2.2} />,
      bg: "#EFF6FF",
    },
    {
      id: "relax",
      title: t("onboarding.goalRelaxTitle", "Relax & De-stress"),
      desc: t(
        "onboarding.goalRelaxDesc",
        "Calm, thoughtful problem-solving to unwind anytime.",
      ),
      icon: (
        <Heart size={24} color="#059669" fill="#10B98130" strokeWidth={2} />
      ),
      bg: "#ECFDF5",
    },
    {
      id: "streak",
      title: t("onboarding.goalStreakTitle", "Build a Winning Streak"),
      desc: t(
        "onboarding.goalStreakDesc",
        "Maintain daily consistency and collect royal crowns.",
      ),
      icon: (
        <Flame size={24} color="#EA580C" fill="#EA580C" strokeWidth={1.8} />
      ),
      bg: "#FFF7ED",
    },
    {
      id: "master",
      title: t("onboarding.goalMasterTitle", "Master Advanced Logic"),
      desc: t(
        "onboarding.goalMasterDesc",
        "Learn advanced pencil candidates and beat personal bests.",
      ),
      icon: (
        <Trophy size={24} color="#D97706" fill="#F59E0B25" strokeWidth={2} />
      ),
      bg: "#FEF3C7",
    },
  ];
  const cardScales = useRef(goalItems.map(() => new Animated.Value(1))).current;

  const animateCard = (index: number, toValue: number) => {
    Animated.spring(cardScales[index], {
      toValue,
      friction: 6,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.stepContainer}>
      <SplitText
        text={t("onboarding.s2GoalTitle", "What is your primary goal?")}
        splitType="words"
        triggerOnVisible={false}
        delay={60}
        duration={500}
        ease={Easing.out(Easing.cubic)}
        from={{ opacity: 0, translateY: 18 }}
        to={{ opacity: 1, translateY: 0 }}
        fontSize={26}
        fontWeight="800"
        color="#111827"
        lineHeightMultiplier={1.23}
        textAlign="left"
        containerStyle={styles.stepTitleContainer}
      />
      <Text style={styles.stepSubtitle}>
        {t(
          "onboarding.s2GoalSubtitle",
          "This helps us personalize your daily challenges, hints, and performance stats.",
        )}
      </Text>

      <View style={styles.cardsList}>
        {goalItems.map((item, index) => {
          const isSelected = goal === item.id;
          return (
            <AnimatedTouchableOpacity
              key={item.id}
              onPress={() => onSelectGoal(item.id)}
              onPressIn={() => animateCard(index, 0.98)}
              onPressOut={() => animateCard(index, 1)}
              style={[
                styles.goalCard,
                { transform: [{ scale: cardScales[index] }] },
                isSelected && styles.goalCardSelected,
              ]}
              activeOpacity={0.75}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={`${item.title}, ${item.desc}`}
            >
              <View style={[styles.goalIconWrap, { backgroundColor: item.bg }]}>
                {item.icon}
              </View>
              <View style={styles.goalTextWrap}>
                <Text
                  style={[
                    styles.goalCardTitle,
                    isSelected && styles.goalCardTitleSelected,
                  ]}
                >
                  {item.title}
                </Text>
                <Text style={styles.goalCardDesc}>{item.desc}</Text>
              </View>
              <View
                style={[
                  styles.goalRadio,
                  isSelected && styles.goalRadioSelected,
                ]}
              >
                {isSelected && (
                  <Check size={14} color="#FFFFFF" strokeWidth={3} />
                )}
              </View>
            </AnimatedTouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stepContainer: {
    width: "100%",
    backgroundColor: "transparent",
  },
  stepTitleContainer: {
    marginBottom: 6,
  },
  stepSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 19,
    marginBottom: 26,
  },
  cardsList: {
    gap: 13,
  },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: "#111827",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  goalCardSelected: {
    borderColor: "#111827",
    borderWidth: 2,
    backgroundColor: "#FAFAFA",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  goalIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  goalTextWrap: {
    flex: 1,
    marginLeft: 14,
    marginRight: 6,
  },
  goalCardTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  goalCardTitleSelected: {
    fontWeight: "800",
    color: "#111827",
  },
  goalCardDesc: {
    fontSize: 12.5,
    color: "#6B7280",
    lineHeight: 17,
  },
  goalRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  goalRadioSelected: {
    borderColor: "#111827",
    backgroundColor: "#111827",
  },
});
