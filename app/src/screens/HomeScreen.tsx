import React from "react";
import { Text } from "../components/Text";
import {
  View,
  ScrollView,
  useWindowDimensions,
  StyleSheet,
  StatusBar as NativeStatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, Calendar, Settings, Play } from "lucide-react-native";
import { Image } from "expo-image";
import { StreakFlame } from "../components/StreakFlame";
import { MotionButton, Reveal } from "../components/ui/Motion";
import { useGameStore, isDailyChallengeCompleted } from "../store/useGameStore";
import { useShallow } from "zustand/react/shallow";
import { WeeklyCalendarStrip } from "../components/WeeklyCalendarStrip";
import { DashboardPager } from "../components/DashboardPager";
import { AppGradientBackground } from "../components/AppGradientBackground";
import { DifficultyBottomSheet } from "../components/DifficultyBottomSheet";
import { DailyChallengesScreen } from "./DailyChallengesScreen";
import { SettingsScreen } from "./SettingsScreen";
import { AwardsScreen } from "./AwardsScreen";
import { DailyChallengePopup } from "../components/dashboard/DailyChallengePopup";
import { LinearGradient } from "expo-linear-gradient";
import { Difficulty } from "../utils/sudokuLogic";
import { useTranslation } from "../i18n";
import { analyticsService } from "../services/analyticsService";

const MemoizedDailyChallengesScreen = React.memo(DailyChallengesScreen);
const MemoizedSettingsScreen = React.memo(SettingsScreen);

type HomeScreenProps = {
  setScreen: (screen: "home" | "playing") => void;
  startNewGame: (difficulty: Difficulty) => void;
  history?: any[];
  isPremium?: boolean;
  setPremium?: (val: boolean) => void;
  onOpenPaywall?: () => void;
  onRestorePurchases?: () => void;
};

type Tab = "home" | "daily" | "settings";
const TABS: Tab[] = ["home", "daily", "settings"];

// ────────────────────────────────────────────────────────────────────────────
// Bottom Navigation (shared across tabs - Pill Active Style matching Reference)
// ────────────────────────────────────────────────────────────────────────────
const ACTIVE_BLUE = "#0969DA";
const INACTIVE_GRAY = "#656D76";

const BottomNav = React.memo(function BottomNav({
  activeTab,
  setActiveTab,
}: {
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
}) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const isHome = activeTab === "home";
  const isDaily = activeTab === "daily";
  const isSettings = activeTab === "settings";

  return (
    <View
      style={[
        navStyles.container,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      {/* 1. Home Tab */}
      <MotionButton
        onPress={() => setActiveTab("home")}
        style={navStyles.tabItem}
        activeOpacity={0.7}
        delayPressIn={0}
        accessibilityRole="tab"
        accessibilityState={{ selected: isHome }}
        accessibilityLabel={t("tabs.home")}
      >
        <View style={[navStyles.pill, isHome && navStyles.pillActive]}>
          <Home
            size={25}
            color={isHome ? ACTIVE_BLUE : INACTIVE_GRAY}
            fill={isHome ? ACTIVE_BLUE : "transparent"}
            strokeWidth={isHome ? 0 : 2}
          />
        </View>
        <Text
          style={[
            navStyles.tabText,
            isHome ? navStyles.tabTextActive : navStyles.tabTextInactive,
          ]}
        >
          {t("tabs.home")}
        </Text>
      </MotionButton>

      {/* 2. Daily Challenges Tab */}
      <MotionButton
        onPress={() => setActiveTab("daily")}
        style={navStyles.tabItem}
        activeOpacity={0.7}
        delayPressIn={0}
        accessibilityRole="tab"
        accessibilityState={{ selected: isDaily }}
        accessibilityLabel={t("tabs.daily")}
      >
        <View style={[navStyles.pill, isDaily && navStyles.pillActive]}>
          <Calendar
            size={23}
            color={isDaily ? ACTIVE_BLUE : INACTIVE_GRAY}
            strokeWidth={isDaily ? 2.4 : 1.8}
          />
        </View>
        <Text
          style={[
            navStyles.tabText,
            isDaily ? navStyles.tabTextActive : navStyles.tabTextInactive,
          ]}
        >
          {t("tabs.daily")}
        </Text>
      </MotionButton>

      {/* 3. Settings Tab */}
      <MotionButton
        onPress={() => setActiveTab("settings")}
        style={navStyles.tabItem}
        activeOpacity={0.7}
        delayPressIn={0}
        accessibilityRole="tab"
        accessibilityState={{ selected: isSettings }}
        accessibilityLabel={t("tabs.settings", "Settings")}
      >
        <View style={[navStyles.pill, isSettings && navStyles.pillActive]}>
          <Settings
            size={24}
            color={isSettings ? ACTIVE_BLUE : INACTIVE_GRAY}
            strokeWidth={isSettings ? 2.4 : 1.8}
          />
        </View>
        <Text
          style={[
            navStyles.tabText,
            isSettings ? navStyles.tabTextActive : navStyles.tabTextInactive,
          ]}
        >
          {t("tabs.settings", "Settings")}
        </Text>
      </MotionButton>
    </View>
  );
});

const navStyles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E1E4E8",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 8,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingVertical: 2,
  },
  pill: {
    width: 62,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    overflow: "hidden",
  },
  pillActive: {
    backgroundColor: "#DDF4FF",
    borderRadius: 16,
    overflow: "hidden",
  },
  tabText: {
    fontSize: 11,
    marginTop: 3,
    letterSpacing: 0.1,
  },
  tabTextActive: {
    fontWeight: "700",
    color: "#1F2937",
  },
  tabTextInactive: {
    fontWeight: "500",
    color: "#656D76",
  },
});

// ────────────────────────────────────────────────────────────────────────────
// Main HomeScreen
// ────────────────────────────────────────────────────────────────────────────
export default function HomeScreen({
  setScreen,
  startNewGame,
  history,
  isPremium,
  setPremium,
  onOpenPaywall,
  onRestorePurchases,
}: HomeScreenProps) {
  const [showDifficultySheet, setShowDifficultySheet] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<Tab>("home");
  const [showAwards, setShowAwards] = React.useState(false);
  const [visitedTabs, setVisitedTabs] = React.useState<Set<Tab>>(
    () => new Set(["home"]),
  );

  const { t } = useTranslation();
  const scrollRef = React.useRef<ScrollView>(null);
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const {
    totalSolved,
    totalPlayed,
    bestTimeSec,
    streak = 0,
    timer = 0,
    difficulty = "Easy",
    board = [],
    solution = [],
    mistakes = 0,
    isGameCompleted = false,
    dailyChallengesProgress,
  } = useGameStore(
    useShallow((s) => ({
      totalSolved: s.totalSolved,
      totalPlayed: s.totalPlayed,
      bestTimeSec: s.bestTimeSec,
      streak: s.streak,
      timer: s.timer,
      difficulty: s.difficulty,
      board: s.board,
      solution: s.solution,
      mistakes: s.mistakes,
      isGameCompleted: s.isGameCompleted,
      dailyChallengesProgress: s.dailyChallengesProgress,
    })),
  );

  const formatBestTime = (sec: number | null) => {
    if (!sec || sec <= 0) return "--:--";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  const formatProgressTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  const getDifficultyTitle = (diff?: string) => {
    switch (diff) {
      case "Easy":
        return t("diff.easy");
      case "Medium":
        return t("diff.medium");
      case "Hard":
        return t("diff.hard");
      case "Expert":
        return t("diff.expert");
      case "Master":
        return t("diff.master");
      default:
        return diff || "";
    }
  };

  const isOngoingGame =
    board.length === 81 &&
    solution.length === 81 &&
    !isGameCompleted &&
    mistakes < 3;
  const continueProgressLabel = isOngoingGame
    ? `${formatProgressTimer(timer)} · ${getDifficultyTitle(difficulty)}`
    : t("home.selectDifficulty");

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const todayComplete = isDailyChallengeCompleted(
    dailyChallengesProgress,
    todayKey,
  );
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  let monthlySolvedCount = 0;
  if (dailyChallengesProgress) {
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const ds = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const item = dailyChallengesProgress[ds] as any;
      if (item && (typeof item === "boolean" ? item : item.completed)) {
        monthlySolvedCount++;
      }
    }
  }

  const SOLVED = monthlySolvedCount;
  const TOTAL_SOLVED = totalDaysInMonth;
  const WIN_RATE =
    (totalPlayed || 0) > 0
      ? Math.round(((totalSolved || 0) / totalPlayed) * 100)
      : 0;
  const BEST_TIME = formatBestTime(bestTimeSec);
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    if (activeTab === "daily") {
      NativeStatusBar.setBarStyle("light-content");
    } else {
      NativeStatusBar.setBarStyle("dark-content");
    }
    const tabScreenNames: Record<Tab, string> = {
      home: "DashboardScreen",
      daily: "DailyChallengesScreen",
      settings: "SettingsScreen",
    };
    analyticsService.logScreenView(tabScreenNames[activeTab] || activeTab);
  }, [activeTab]);

  React.useEffect(() => {
    if (showAwards) {
      analyticsService.logScreenView("AwardsScreen");
    }
  }, [showAwards]);

  const activeTabRef = React.useRef(activeTab);
  React.useLayoutEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  const dragStartIdx = React.useRef(TABS.indexOf(activeTab));

  const handleOpenAwards = React.useCallback(() => setShowAwards(true), []);
  const handleDifficultySelect = React.useCallback(
    (diff: Difficulty) => {
      setShowDifficultySheet(false);
      startNewGame(diff);
      setScreen("playing");
    },
    [startNewGame, setScreen],
  );

  const handleTabPress = React.useCallback(
    (tab: Tab) => {
      const index = TABS.indexOf(tab);
      dragStartIdx.current = index;
      activeTabRef.current = tab;
      setActiveTab(tab);
      setVisitedTabs((current) =>
        current.has(tab) ? current : new Set(current).add(tab),
      );
      scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: false });
    },
    [SCREEN_WIDTH],
  );

  const handleScrollBeginDrag = React.useCallback(
    (e: any) => {
      const x = e.nativeEvent.contentOffset.x;
      dragStartIdx.current = Math.max(
        0,
        Math.min(Math.round(x / SCREEN_WIDTH), TABS.length - 1),
      );
    },
    [SCREEN_WIDTH],
  );

  const handleScroll = React.useCallback(
    (e: any) => {
      const x = e.nativeEvent.contentOffset.x;
      const startIdx = dragStartIdx.current;
      const rawIdx = x / SCREEN_WIDTH;

      // Stable eager trigger based on drag gesture origin (eliminates jitter and oscillation)
      let targetIdx = startIdx;
      if (rawIdx > startIdx + 0.2) {
        targetIdx = Math.min(Math.floor(rawIdx + 0.8), TABS.length - 1);
      } else if (rawIdx < startIdx - 0.2) {
        targetIdx = Math.max(Math.ceil(rawIdx - 0.8), 0);
      } else {
        targetIdx = startIdx;
      }

      const targetTab = TABS[targetIdx];
      if (targetTab && targetTab !== activeTabRef.current) {
        activeTabRef.current = targetTab;
        setActiveTab(targetTab);
        setVisitedTabs((current) =>
          current.has(targetTab) ? current : new Set(current).add(targetTab),
        );
      }
    },
    [SCREEN_WIDTH],
  );

  const handleScrollEnd = React.useCallback(
    (e: any) => {
      const x = e.nativeEvent.contentOffset.x;
      const finalIdx = Math.max(
        0,
        Math.min(Math.round(x / SCREEN_WIDTH), TABS.length - 1),
      );
      dragStartIdx.current = finalIdx;
      const targetTab = TABS[finalIdx];
      if (targetTab && targetTab !== activeTabRef.current) {
        activeTabRef.current = targetTab;
        setActiveTab(targetTab);
        setVisitedTabs((current) =>
          current.has(targetTab) ? current : new Set(current).add(targetTab),
        );
      }
    },
    [SCREEN_WIDTH],
  );

  return (
    <AppGradientBackground>
      <View style={{ flex: 1, backgroundColor: "transparent" }}>
        {/* Swipeable Tabs Container */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={handleScrollBeginDrag}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onScrollEndDrag={handleScrollEnd}
          onMomentumScrollEnd={handleScrollEnd}
          decelerationRate="fast"
          scrollEnabled={!showAwards}
          style={{ flex: 1 }}
        >
          {/* ── 1. HOME TAB ── */}
          <View
            style={{
              width: SCREEN_WIDTH,
              flex: 1,
              paddingTop: insets.top,
              justifyContent: "center",
            }}
          >
            <ScrollView
              style={{ flex: 1, paddingHorizontal: 13 }}
              showsVerticalScrollIndicator={false}
            >
              {/* ── Header ── */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 10,
                  marginBottom: 10,
                  marginHorizontal: 5,
                }}
              >
                <Image
                  source={require("../../assets/sudukoLogo.svg")}
                  style={{ width: 140, height: 40 }}
                  contentFit="contain"
                />
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <MotionButton
                    onPress={() => setShowAwards(true)}
                    accessibilityLabel={`${t("awards.title")}, ${t("home.streak")} ${streak}`}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#FFFFFF",
                      borderWidth: 0.7,
                      borderColor: streak > 0 ? "#E5E7EB" : "#E5E7EB",
                      borderRadius: 999,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      marginRight: 5,
                      shadowColor: streak > 0 ? "#E5E7EB" : "#000000",
                      shadowOpacity: streak > 0 ? 0.22 : 0.04,
                      shadowRadius: streak > 0 ? 8 : 4,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: streak > 0 ? 3 : 1,
                    }}
                  >
                    <StreakFlame size={22} />
                    <Text
                      style={{
                        color: streak > 0 ? "#374151" : "#374151",
                        fontWeight: "bold",
                        marginLeft: 7,
                        fontSize: 15,
                      }}
                    >
                      {streak}
                    </Text>
                  </MotionButton>
                </View>
              </View>

              {/* ── Dashboard: Calendar + Pager ── */}
              <Reveal style={{ marginBottom: 7 }}>
                {/* Calendar Strip */}
                <WeeklyCalendarStrip />

                {/* Stats + Chart */}
                <DashboardPager
                  solved={SOLVED}
                  totalSolved={TOTAL_SOLVED}
                  lifetimeTotalSolved={totalSolved || 0}
                  winRate={WIN_RATE}
                  bestTime={BEST_TIME}
                  todayComplete={todayComplete}
                  onOpenDaily={() => handleTabPress("daily")}
                />
              </Reveal>

              {/* ── Action Buttons ── */}
              <Reveal delay={80} style={{ gap: 10 }}>
                {/* ── New Game (Primary — Top) ── */}
                <MotionButton
                  onPress={() => setShowDifficultySheet(true)}
                  accessibilityLabel={t("home.newGame")}
                  style={{
                    borderRadius: 18,
                    overflow: "hidden",
                    shadowColor: "#1D4ED8",
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 4,
                  }}
                >
                  <LinearGradient
                    colors={["#2563EB", "#1D4ED8"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      height: 70,
                      paddingVertical: 14,
                      paddingHorizontal: 16,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontWeight: "700",
                          fontSize: 16,
                          letterSpacing: -0.2,
                        }}
                      >
                        {t("home.newGame")}
                      </Text>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          marginTop: 3,
                        }}
                      >
                        <StreakFlame size={16} color="rgba(255,255,255,0.85)" />
                        <Text
                          style={{
                            color: "rgba(255,255,255,0.85)",
                            fontSize: 12.5,
                            marginLeft: 4,
                            fontWeight: "500",
                          }}
                        >
                          {streak > 0
                            ? `${t("home.streak")} ${streak}`
                            : t("home.startStreak")}
                        </Text>
                      </View>
                    </View>
                    {/* Right arrow circle */}
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: "rgba(255,255,255,0.22)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Play
                        size={16}
                        color="#FFFFFF"
                        fill="#FFFFFF"
                        style={{ marginLeft: 2 }}
                      />
                    </View>
                  </LinearGradient>
                </MotionButton>

                {/* ── Continue Game (Secondary — Bottom) ── */}
                {isOngoingGame && (
                  <MotionButton
                    accessibilityLabel={`${t("home.continueGame")}, ${continueProgressLabel}`}
                    onPress={() => setScreen("playing")}
                    style={{
                      height: 70,
                      backgroundColor: "#FFFFFF",
                      borderRadius: 18,
                      paddingVertical: 14,
                      paddingHorizontal: 16,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderWidth: 1,
                      borderColor: "#EEF0F3",
                      shadowColor: "#00000040",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.03,
                      shadowRadius: 3,
                      elevation: 4,
                    }}
                  >
                    <View style={{ flex: 1, marginRight: 16 }}>
                      <Text
                        style={{
                          color: "#0F172A",
                          fontWeight: "700",
                          fontSize: 16,
                          letterSpacing: -0.2,
                        }}
                      >
                        {t("home.continueGame")}
                      </Text>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          marginTop: 3,
                        }}
                      >
                        <Play size={11} color="#64748B" fill="#64748B" />
                        <Text
                          style={{
                            color: "#64748B",
                            fontSize: 12.5,
                            marginLeft: 4,
                            fontWeight: "500",
                          }}
                        >
                          {continueProgressLabel}
                        </Text>
                      </View>
                    </View>
                    {/* Right play circle button */}
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: "#F1F5F9",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Play
                        size={15}
                        color="#0F172A"
                        fill="#0F172A"
                        style={{ marginLeft: 2 }}
                      />
                    </View>
                  </MotionButton>
                )}
              </Reveal>

              <View style={{ height: Math.max(insets.bottom, 10) + 85 }} />
            </ScrollView>
          </View>

          {/* ── 2. DAILY CHALLENGES TAB ── */}
          <View style={{ width: SCREEN_WIDTH, flex: 1 }}>
            {visitedTabs.has("daily") && <MemoizedDailyChallengesScreen />}
          </View>

          {/* ── 3. SETTINGS TAB ── */}
          <View
            style={{
              width: SCREEN_WIDTH,
              flex: 1,
            }}
          >
            {visitedTabs.has("settings") && (
              <MemoizedSettingsScreen
                onOpenPaywall={onOpenPaywall}
                onRestorePurchases={onRestorePurchases}
                onOpenAwards={handleOpenAwards}
              />
            )}
          </View>
        </ScrollView>

        {/* Bottom Nav */}
        {!showAwards && (
          <BottomNav activeTab={activeTab} setActiveTab={handleTabPress} />
        )}

        {/* Full-Screen Awards Overlay */}
        {showAwards && (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: "#EFF3F8",
                paddingTop: insets.top,
                zIndex: 999,
              },
            ]}
          >
            <AwardsScreen onBack={() => setShowAwards(false)} />
          </View>
        )}

        <DifficultyBottomSheet
          visible={showDifficultySheet}
          onClose={() => setShowDifficultySheet(false)}
          onSelect={handleDifficultySelect}
        />

        <DailyChallengePopup
          onStart={(dateStr) => {
            useGameStore.getState().startDailyChallenge(dateStr);
          }}
        />
      </View>
    </AppGradientBackground>
  );
}
