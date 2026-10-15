import React, { useRef } from "react";
import { Animated, View, TouchableOpacity, StyleSheet } from "react-native";
import { Easing } from "react-native-reanimated";
import { Sun, Coffee, MoonStar, BellOff, Check } from "lucide-react-native";
import { Text } from "../Text";
import SplitText from "../ui/SplitText";
import { useTranslation } from "../../i18n";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export type ReminderSlotType =
  | "morning"
  | "afternoon"
  | "evening"
  | "none"
  | null;

interface Step3ReminderProps {
  reminderSlot: ReminderSlotType;
  onSelectSlot: (slot: "morning" | "afternoon" | "evening" | "none") => void;
}

export function Step3Reminder({
  reminderSlot,
  onSelectSlot,
}: Step3ReminderProps) {
  const { t } = useTranslation();
  const reminderOptions = [
    {
      id: "morning" as const,
      label: t("onboarding.remindMorning", "Morning (9:00 AM)"),
      sub: t(
        "onboarding.remindMorningSub",
        "Start your day with an energized brain",
      ),
      icon: (
        <Sun size={24} color="#D97706" fill="#F59E0B25" strokeWidth={2.2} />
      ),
      bg: "#FEF3C7",
    },
    {
      id: "afternoon" as const,
      label: t("onboarding.remindAfternoon", "Afternoon (2:00 PM)"),
      sub: t("onboarding.remindAfternoonSub", "Mid-day mental recharge break"),
      icon: (
        <Coffee size={24} color="#C2410C" fill="#EA580C20" strokeWidth={2} />
      ),
      bg: "#FFF7ED",
    },
    {
      id: "evening" as const,
      label: t("onboarding.remindEvening", "Evening (8:00 PM)"),
      sub: t("onboarding.remindEveningSub", "Calm unwinding before sleep"),
      icon: (
        <MoonStar size={24} color="#7C3AED" fill="#8B5CF625" strokeWidth={2} />
      ),
      bg: "#F5F3FF",
    },
    {
      id: "none" as const,
      label: t("onboarding.remindNone", "No reminder"),
      sub: t(
        "onboarding.remindNoneSub",
        "I will open the game myself without alerts",
      ),
      icon: <BellOff size={24} color="#6B7280" strokeWidth={2} />,
      bg: "#F3F4F6",
    },
  ];
  const cardScales = useRef(
    reminderOptions.map(() => new Animated.Value(1)),
  ).current;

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
        text={t("onboarding.s3ReminderTitle", "Daily Challenge Reminder")}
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
          "onboarding.s3ReminderSubtitle",
          "Choose your preferred reminder time so your daily streak flame never dies.",
        )}
      </Text>

      <View style={styles.cardsList}>
        {reminderOptions.map((slot, index) => {
          const isSelected = reminderSlot === slot.id;
          return (
            <AnimatedTouchableOpacity
              key={slot.id}
              onPress={() => onSelectSlot(slot.id)}
              onPressIn={() => animateCard(index, 0.98)}
              onPressOut={() => animateCard(index, 1)}
              style={[
                styles.channelRow,
                { transform: [{ scale: cardScales[index] }] },
                isSelected && styles.channelRowSelected,
              ]}
              activeOpacity={0.75}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={`${slot.label}, ${slot.sub}`}
            >
              <View
                style={[styles.channelIconBox, { backgroundColor: slot.bg }]}
              >
                {slot.icon}
              </View>
              <View style={styles.channelTextWrap}>
                <Text
                  style={[
                    styles.channelRowText,
                    isSelected && styles.channelRowTextSelected,
                  ]}
                >
                  {slot.label}
                </Text>
                <Text style={styles.channelRowSub}>{slot.sub}</Text>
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
  channelRow: {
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
  channelRowSelected: {
    borderColor: "#111827",
    borderWidth: 2,
    backgroundColor: "#FAFAFA",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  channelIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  channelTextWrap: {
    flex: 1,
    marginLeft: 14,
    marginRight: 6,
  },
  channelRowText: {
    fontSize: 15.5,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  channelRowTextSelected: {
    fontWeight: "800",
    color: "#111827",
  },
  channelRowSub: {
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
