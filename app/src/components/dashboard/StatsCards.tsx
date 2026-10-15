import React from "react";
import { Text } from "../ui/Text";
import { View, TouchableOpacity } from "react-native";
import { Svg, Circle } from "react-native-svg";
import { Flame, Clock } from "lucide-react-native";
import { useTranslation } from "../../i18n";
import {
  useGameStore,
  isDailyChallengeCompleted,
  getDailyDifficulty,
} from "../../store/useGameStore";

const DIFFICULTY_THEME: Record<
  string,
  {
    labelKey: "diff.easy" | "diff.medium" | "diff.hard" | "diff.expert";
    color: string;
    bg: string;
    border: string;
  }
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
};

function getTimeRemainingUntilMidnight(now: Date = new Date()): string {
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  const diffSec = Math.floor(diffMs / 1000);
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return "< 1m";
}

// ─── Shared card shadow style ────────────────────────────────────────────────
export const CARD_SHADOW = {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  borderWidth: 1,
  borderColor: "#EEF0F3",
  shadowColor: "#00000040",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.03,
  shadowRadius: 3,
  elevation: 4,
};

// ─── Icon bubble ────────────────────────────────────────────────────────────
export function IconBubble({
  children,
  bg,
}: {
  children: React.ReactNode;
  bg: string;
}) {
  return (
    <View
      style={{
        width: 52,
        height: 52,
        borderRadius: 999,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </View>
  );
}

// ─── Progress Ring matching screenshot ───────────────────────────────────────
export function ProgressRingFlame({
  size = 85,
  progress = 0,
}: {
  size?: number;
  progress?: number;
}) {
  const strokeWidth = 8;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const strokeDashoffset = circumference * (1 - clampedProgress);

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 1,
      }}
    >
      <Svg width={size} height={size}>
        {/* Outer subtle ring track matching screenshot */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#EEF1F7"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Active progress arc (if any) */}
        {clampedProgress > 0 && (
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#1C1F2E"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            fill="transparent"
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
      </Svg>

      {/* Center circular bubble with solid black flame matching screenshot */}
      <View
        style={{
          position: "absolute",
          width: 30,
          height: 30,
          borderRadius: 18,
          backgroundColor: "#F4F5F9",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Flame size={18} color="#1C1F2E" fill="#1C1F2E" />
      </View>
    </View>
  );
}

// ─── Hero Card (large, full-width) ───────────────────────────────────────────
export function HeroCard({
  value,
  total,
  label,
  subtitle,
  icon,
  iconBg,
  progress,
  hideTotal,
  onPress,
  onRightPress,
}: {
  value: number;
  total: number;
  label: string;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  iconBg?: string;
  progress?: number;
  hideTotal?: boolean;
  onPress?: () => void;
  onRightPress?: () => void;
}) {
  const content = (
    <View
      style={{
        ...CARD_SHADOW,
        height: 118,
        paddingHorizontal: 18,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flex: 1, justifyContent: "center" }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 3 }}>
          <Text
            style={{
              fontSize: 38,
              fontWeight: "bold",
              color: "#1C1F2E",
              lineHeight: 42,
              marginLeft: 2,
            }}
          >
            {value}
          </Text>
          {!hideTotal && (
            <Text style={{ fontSize: 14, color: "#9CA3AF", marginBottom: 5 }}>
              /{total}
            </Text>
          )}
        </View>
        <Text
          style={{
            fontSize: 13.5,
            color: "#6B7280",
            fontWeight: "600",
            marginTop: 1,
            marginLeft: 3,
          }}
        >
          {label}
        </Text>
        {subtitle}
      </View>
      {onRightPress ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={(e) => {
            e.stopPropagation?.();
            onRightPress();
          }}
        >
          {icon ? (
            <IconBubble bg={iconBg || "#FEF3E2"}>{icon}</IconBubble>
          ) : (
            <ProgressRingFlame
              progress={progress ?? (total > 0 ? value / total : 0)}
            />
          )}
        </TouchableOpacity>
      ) : icon ? (
        <IconBubble bg={iconBg || "#FEF3E2"}>{icon}</IconBubble>
      ) : (
        <ProgressRingFlame
          progress={progress ?? (total > 0 ? value / total : 0)}
        />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}


// ─── Small Stat Card ──────────────────────────────────────────────────────────
export function SmallCard({
  value,
  label,
  icon,
  iconBg,
}: {
  value: string;
  label: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <View style={{ ...CARD_SHADOW, flex: 1, padding: 14 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "bold",
          color: "#1C1F2E",
          marginBottom: 4,
        }}
      >
        {value}
      </Text>
      <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 12 }}>
        {label}
      </Text>
      <IconBubble bg={iconBg}>{icon}</IconBubble>
    </View>
  );
}

// ─── Combined export (HeroCard & DailyChallengeCard toggle on click) ──────────
interface StatsCardsProps {
  solved: number;
  totalSolved: number;
  lifetimeTotalSolved?: number;
  todayComplete?: boolean;
  onOpenDaily?: () => void;
}

export function StatsCards({
  solved,
  totalSolved,
  lifetimeTotalSolved,
  todayComplete,
  onOpenDaily,
}: StatsCardsProps) {
  const { t } = useTranslation();
  // 0: Monthly Challenges, 1: Total Solved, 2: Daily Challenges
  const [cardIndex, setCardIndex] = React.useState<number>(0);
  const dailyChallengesProgress = useGameStore((s) => s.dailyChallengesProgress);

  const [currentDate, setCurrentDate] = React.useState<Date>(() => new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const todayKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate() + 1,
  );
  const tomorrowKey = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

  const isTodayDone =
    todayComplete !== undefined
      ? todayComplete
      : isDailyChallengeCompleted(dailyChallengesProgress, todayKey);

  const timeLeftStr = getTimeRemainingUntilMidnight(currentDate);

  const todayDiff = getDailyDifficulty(todayKey);
  const tomorrowDiff = getDailyDifficulty(tomorrowKey);
  const activeDiff = isTodayDone ? tomorrowDiff : todayDiff;
  const activeTheme = DIFFICULTY_THEME[activeDiff] || DIFFICULTY_THEME.Medium;
  const activeDiffLabel = t(activeTheme.labelKey, activeDiff);

  const progress = totalSolved > 0 ? solved / totalSolved : 0;
  const nextCard = () => setCardIndex((prev) => (prev + 1) % 3);

  return (
    <View style={{ marginTop: 10 }}>
      {cardIndex === 0 && (
        <HeroCard
          value={solved}
          total={totalSolved}
          label={t("home.monthlyChallenges", "Monthly Challenges")}
          progress={progress}
          onPress={nextCard}
        />
      )}
      {cardIndex === 1 && (
        <HeroCard
          value={lifetimeTotalSolved || 0}
          total={0}
          hideTotal={true}
          label={t("home.totalPuzzlesSolved") || "Total Puzzles Solved"}
          progress={isTodayDone ? 1 : 0}
          onPress={nextCard}
        />
      )}
      {cardIndex === 2 && (
        <HeroCard
          value={isTodayDone ? 1 : 0}
          total={1}
          label={t("daily.title", "Daily Challenges")}
          subtitle={
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
                marginLeft: 2,
              }}
            >
              <Clock size={11} color="#64748B" strokeWidth={2.2} />
              <Text
                style={{
                  fontSize: 11,
                  color: "#64748B",
                  fontWeight: "500",
                }}
              >
                {isTodayDone
                  ? t("daily.nextPrefix", "Next:")
                  : t("daily.todayPrefix", "Today:")}
              </Text>
              <View
                style={{
                  backgroundColor: activeTheme.bg,
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                  borderRadius: 4,
                  borderWidth: 0.5,
                  borderColor: activeTheme.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "700",
                    color: activeTheme.color,
                  }}
                >
                  {activeDiffLabel}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 11,
                  color: isTodayDone ? "#64748B" : "#2563EB",
                  fontWeight: "600",
                }}
              >
                {isTodayDone
                  ? `${t("daily.inPrefix", "in")} ${timeLeftStr}`
                  : `• ${timeLeftStr} ${t("daily.leftSuffix", "left")}`}
              </Text>
            </View>
          }
          progress={isTodayDone ? 1 : 0}
          onPress={nextCard}
          onRightPress={onOpenDaily}
        />
      )}
    </View>
  );
}
