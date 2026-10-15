import { StatusBar } from "expo-status-bar";
import { Text } from "./src/components/Text";
import {
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  InteractionManager,
  StyleSheet,
  Modal,
  LogBox,
  Image,
  AppState,
} from "react-native";

LogBox.ignoreLogs([
  "PurchasesError",
  "USER_CANCELED",
  "Purchase was cancelled",
  "BillingWrapper purchases failed to update",
]);
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useEffect, useState, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { StatusBar as NativeStatusBar } from "react-native";
import { analyticsService } from "./src/services/analyticsService";
import Purchases from "react-native-purchases";
import RevenueCatUI from "react-native-purchases-ui";
import Board from "./src/components/Board";
import Keypad from "./src/components/Keypad";
import TopBar from "./src/components/TopBar";
import BottomBannerAd from "./src/components/BottomBannerAd";
import HomeScreen from "./src/screens/HomeScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import Paywall from "./src/components/ui/Paywall";
import {
  useGameStore,
  flushPendingPersistWrites,
} from "./src/store/useGameStore";
import { LinearGradient } from "expo-linear-gradient";
import { Difficulty } from "./src/utils/sudokuLogic";
import { purchaseService } from "./src/services/purchaseService";
import {
  useFonts,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  showRewardedAd as adManagerShowRewarded,
  showInterstitialAd as adManagerShowInterstitial,
} from "./src/services/adManager";
import InAppNotificationBanner from "./src/components/InAppNotificationBanner";
import {
  notificationService,
  type NotificationPayload,
} from "./src/services/notificationService";
import { localNotificationScheduler } from "./src/services/localNotificationScheduler";
import WinScreen from "./src/components/game/WinScreen";
import { RotateCcw, Heart } from "lucide-react-native";
import { MotionButton } from "./src/components/ui/Motion";
import { haptics } from "./src/utils/haptics";
import { useTranslation } from "./src/i18n";

const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const normalizeDifficulty = (value: unknown): Difficulty => {
  if (typeof value !== "string") return "Easy";
  const normalized =
    value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  return [
    "Fast",
    "Easy",
    "Medium",
    "Hard",
    "Expert",
    "Master",
    "Extreme",
  ].includes(normalized)
    ? (normalized as Difficulty)
    : "Easy";
};

export default function App() {
  const { t } = useTranslation();
  const {
    screen,
    setScreen,
    mistakes,
    secondChance,
    restartCurrentGame,
    isPremium,
    setPremium,
    fetchRemoteConfig,
    history,
    startNewGame,
    addHint,
    useHint,
    currentDailyChallenge,
    completeDailyChallenge,
    difficulty,
    recordGameWon,
    startDailyChallenge,
    hasSeenWelcome,
    completeWelcome,
    resetWelcome,
    hasCompletedOnboarding,
    completeOnboarding,
  } = useGameStore(
    useShallow((state) => ({
      screen: state.screen,
      setScreen: state.setScreen,
      mistakes: state.mistakes,
      secondChance: state.secondChance,
      restartCurrentGame: state.restartCurrentGame,
      isPremium: state.isPremium,
      setPremium: state.setPremium,
      fetchRemoteConfig: state.fetchRemoteConfig,
      history: state.history,
      startNewGame: state.startNewGame,
      addHint: state.addHint,
      useHint: state.useHint,
      currentDailyChallenge: state.currentDailyChallenge,
      completeDailyChallenge: state.completeDailyChallenge,
      difficulty: state.difficulty,
      recordGameWon: state.recordGameWon,
      startDailyChallenge: state.startDailyChallenge,
      hasSeenWelcome: state.hasSeenWelcome,
      completeWelcome: state.completeWelcome,
      resetWelcome: state.resetWelcome,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      completeOnboarding: state.completeOnboarding,
    })),
  );

  // Subscribe to derived booleans instead of the full 81-cell board. This
  // keeps the root screen stable while the player enters numbers.
  const isGameWon = useGameStore(
    (state) =>
      state.board.length === 81 &&
      state.board.every(
        (cell, index) =>
          cell.value !== null &&
          !cell.isError &&
          state.solution[index] === cell.value,
      ) &&
      state.mistakes < 3,
  );
  const isBoardEmpty = useGameStore(
    (state) =>
      state.board.length !== 81 ||
      state.board.every((cell) => cell.value === null),
  );

  const isGameOver = mistakes >= 3;

  const [bannerLoaded, setBannerLoaded] = useState(false);
  const [foregroundNotification, setForegroundNotification] =
    useState<NotificationPayload | null>(null);
  const [showRcPaywall, setShowRcPaywall] = useState(false);
  const [showCustomPaywall, setShowCustomPaywall] = useState(false);
  const [pendingOnboardingDiff, setPendingOnboardingDiff] =
    useState<Difficulty | null>(null);

  const handleNotificationAction = (payload: NotificationPayload) => {
    if (__DEV__) {
      console.log("🎯 [Notification Action Handler] received");
    }
    const action = payload.data?.action || payload.data?.screen;
    if (
      action === "daily" ||
      payload.title?.toLowerCase().includes("daily") ||
      payload.data?.slotId?.includes("streak") ||
      payload.data?.slotId?.includes("morning")
    ) {
      const todayStr = getLocalDateString();
      startDailyChallenge(todayStr);
    } else if (action === "quick_game" || action === "play") {
      const diff = normalizeDifficulty(payload.data?.difficulty);
      startNewGame(diff);
    } else {
      setScreen("home");
    }
  };

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });

  useEffect(() => {
    if (screen === "playing") {
      NativeStatusBar.setBarStyle("light-content");
    } else {
      NativeStatusBar.setBarStyle("dark-content");
    }
    NativeStatusBar.setBackgroundColor("transparent", true);
    NativeStatusBar.setTranslucent(true);

    let responseSubscription: { remove: () => void } | null = null;
    const interactionTask = InteractionManager.runAfterInteractions(() => {
      fetchRemoteConfig();
      purchaseService.initialize().catch((err) => {
        console.warn("⚠️ [RevenueCat] Initialization error:", err);
      });

      // Initialize Firebase Cloud Messaging Push Notifications
      notificationService.initialize(
        (payload) => handleNotificationAction(payload),
        (payload) => setForegroundNotification(payload),
        useGameStore.getState().settings?.notificationsEnabled ?? true,
      );

      // Initialize Local 6 Daily Recurring Notifications
      try {
        const ExpoNotifications = require("expo-notifications");
        if (ExpoNotifications?.setNotificationHandler) {
          ExpoNotifications.setNotificationHandler({
            handleNotification: async () => ({
              shouldShowAlert: false,
              shouldPlaySound: true,
              shouldSetBadge: false,
              shouldShowBanner: false,
              shouldShowList: true,
            }),
          });
        }

        const {
          settings: currentSettings,
          hasCompletedOnboarding: isOnboarded,
        } = useGameStore.getState();
        if (isOnboarded && currentSettings?.notificationsEnabled !== false) {
          localNotificationScheduler.scheduleDailyNotifications();
        } else {
          // Remove schedules left by an older session if the user has turned
          // notifications off (or has not enabled them yet).
          localNotificationScheduler.cancelAllDailyNotifications();
        }

        if (ExpoNotifications?.addNotificationResponseReceivedListener) {
          responseSubscription =
            ExpoNotifications.addNotificationResponseReceivedListener(
              (response: any) => {
                const content = response?.notification?.request?.content;
                if (content?.data) {
                  handleNotificationAction({
                    title: content.title ?? undefined,
                    body: content.body ?? undefined,
                    data: content.data as Record<string, string>,
                  });
                }
              },
            );
        }
      } catch (e) {
        console.log(
          "ℹ️ [Local Notifications] Scheduler waiting for native rebuild:",
          e,
        );
      }
    });

    return () => {
      interactionTask.cancel();
      responseSubscription?.remove?.();
    };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "background" || nextState === "inactive") {
        flushPendingPersistWrites();
      }
    });
    return () => sub.remove();
  }, []);

  const showRewardedAd = (onReward: () => void) => {
    adManagerShowRewarded(
      onReward,
      (errMsg) => Alert.alert("Ad Notice", errMsg),
      isPremium,
    );
  };

  const handleBackToHome = () => {
    if (isGameWon) {
      adManagerShowInterstitial(() => setScreen("home"), isPremium);
    } else {
      setScreen("home");
    }
  };

  const buyPremium = (onboardingDiff?: Difficulty | null) => {
    if (onboardingDiff) {
      setPendingOnboardingDiff(onboardingDiff);
    }
    NativeStatusBar.setBarStyle("dark-content", true);
    analyticsService.logPaywallViewed(
      onboardingDiff ? "onboarding" : "in_game",
    );
    setShowCustomPaywall(true);
  };

  const restorePurchases = async () => {
    const result = await purchaseService.restorePurchases();
    if (result) {
      analyticsService.logPurchaseRestored();
    }
    return result;
  };

  const recordedWinRef = useRef<boolean>(false);
  const recordedLossRef = useRef<boolean>(false);

  // ── GA4 Screen View Tracking ───────────────────────────────────────────────
  useEffect(() => {
    let activeScreen = "HomeScreen";
    if (!hasSeenWelcome) {
      activeScreen = "WelcomeScreen";
    } else if (!hasCompletedOnboarding) {
      activeScreen = "OnboardingScreen";
    } else if (screen === "playing") {
      activeScreen = "PlayingScreen";
    } else {
      activeScreen = "HomeScreen";
    }
    analyticsService.logScreenView(activeScreen);
  }, [hasSeenWelcome, hasCompletedOnboarding, screen]);

  useEffect(() => {
    if (showRcPaywall || showCustomPaywall) {
      analyticsService.logScreenView("PaywallScreen");
    }
  }, [showRcPaywall, showCustomPaywall]);

  useEffect(() => {
    if (!isGameWon && !isGameOver) {
      recordedWinRef.current = false;
      recordedLossRef.current = false;
    }
  }, [isGameWon, isGameOver]);

  useEffect(() => {
    if (screen === "playing") {
      if (isBoardEmpty) {
        startNewGame(difficulty || "Medium");
      }
    }
  }, [screen, isBoardEmpty, difficulty, startNewGame]);

  useEffect(() => {
    if (isGameWon && !recordedWinRef.current) {
      recordedWinRef.current = true;
      const currentTimer = useGameStore.getState().timer;
      const currentMistakes = useGameStore.getState().mistakes;
      const curDaily = useGameStore.getState().currentDailyChallenge;
      const curDiff = useGameStore.getState().difficulty;

      analyticsService.logGameWon({
        difficulty: curDiff,
        timeTaken: currentTimer,
        mistakes: currentMistakes,
        isDaily: !!curDaily,
      });

      recordGameWon(curDiff, currentTimer);

      if (curDaily) {
        completeDailyChallenge(curDaily, currentTimer, currentMistakes);
      }
    } else if (isGameOver && !recordedLossRef.current) {
      recordedLossRef.current = true;
      const currentTimer = useGameStore.getState().timer;
      const currentMistakes = useGameStore.getState().mistakes;
      const curDaily = useGameStore.getState().currentDailyChallenge;
      const curDiff = useGameStore.getState().difficulty;

      analyticsService.logGameLost({
        difficulty: curDiff,
        timeTaken: currentTimer,
        mistakes: currentMistakes,
        isDaily: !!curDaily,
      });
    }
  }, [isGameWon, isGameOver, completeDailyChallenge, recordGameWon]);

  if (!fontsLoaded) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  const formatWinTime = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <InAppNotificationBanner
        notification={foregroundNotification}
        onPress={(payload) => handleNotificationAction(payload)}
        onDismiss={() => setForegroundNotification(null)}
      />
      {!hasSeenWelcome ? (
        <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
          <WelcomeScreen
            onGetStarted={() => {
              completeWelcome();
            }}
            onRestorePurchases={restorePurchases}
          />
        </View>
      ) : !hasCompletedOnboarding ? (
        <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
          <OnboardingScreen
            onBack={() => {
              resetWelcome();
            }}
            onFinish={(chosenDifficulty) => {
              completeOnboarding(chosenDifficulty || "Easy");
              setScreen("home");
            }}
          />
        </View>
      ) : screen === "home" ? (
        <HomeScreen
          setScreen={setScreen}
          startNewGame={startNewGame}
          history={history}
          isPremium={isPremium}
          setPremium={setPremium}
          onOpenPaywall={buyPremium}
          onRestorePurchases={restorePurchases}
        />
      ) : (
        <View style={{ flex: 1, backgroundColor: "#F5F7F9" }}>
          {/* ── Top Blue Section with Bottom-Left & Bottom-Right Rounded Corners ── */}
          <View style={styles.topBlueSection}>
            <LinearGradient
              colors={["#1E3A8A", "#2563EB", "#3B82F6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <TopBar
              showRewardedAd={showRewardedAd}
              onOpenPaywall={buyPremium}
            />
          </View>

          {/* ── Main Playing Area: Board, Keypad & Bottom Banner Ad ── */}
          <View style={styles.playingWhiteSheet}>
            <View style={styles.gameContentContainer}>
              <Board />
              <Keypad showRewardedAd={showRewardedAd} />
            </View>

            {/* ── Banner Ad Anchored to Bottom of Screen ── */}
            <BottomBannerAd
              isPremium={isPremium}
              bannerLoaded={bannerLoaded}
              setBannerLoaded={setBannerLoaded}
            />
          </View>

          {/* ── Win / Game Over Modal ── */}
          {/* ── Win Screen ── */}
          {isGameWon && (
            <WinScreen
              onNewGame={() => {
                startNewGame(difficulty || "Medium");
              }}
              onHome={handleBackToHome}
            />
          )}

          {/* ── Game Over Modal ── */}
          {isGameOver && !isGameWon && (
            <Modal
              transparent
              visible={isGameOver && !isGameWon}
              animationType="fade"
              onRequestClose={handleBackToHome}
            >
              <View
                style={{
                  flex: 1,
                  backgroundColor: "rgba(15, 23, 42, 0.68)",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 24,
                }}
              >
                <View
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: 28,
                    paddingTop: 24,
                    paddingBottom: 22,
                    paddingHorizontal: 22,
                    alignItems: "center",
                    width: "86%",
                    maxWidth: 330,
                    shadowColor: "#000",
                    shadowOpacity: 0.2,
                    shadowRadius: 20,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 10,
                  }}
                >
                  {/* 3D Claymorphic Illustration */}
                  <Image
                    source={require("./assets/game-over.png")}
                    style={{
                      width: 150,
                      height: 140,
                      marginBottom: 6,
                    }}
                    resizeMode="contain"
                  />

                  {/* Mistakes Pill Badge */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: "#FEE2E2",
                      borderRadius: 999,
                      paddingHorizontal: 12,
                      paddingVertical: 3,
                      marginBottom: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: "#DC2626",
                        letterSpacing: 0.2,
                      }}
                    >
                      Mistakes: 3/3
                    </Text>
                  </View>

                  <Text
                    style={{
                      fontSize: 23,
                      fontWeight: "800",
                      color: "#111827",
                      marginBottom: 6,
                      textAlign: "center",
                    }}
                  >
                    {t("game.gameOver", "Game Over")}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      textAlign: "center",
                      lineHeight: 20,
                      marginBottom: 22,
                      paddingHorizontal: 6,
                    }}
                  >
                    {t(
                      "game.lossSubtitle",
                      "You made 3 mistakes. Better luck next time!",
                    )}
                  </Text>

                  {/* Second Chance (only on game over) */}
                  <MotionButton
                    onPress={() => {
                      haptics.impactMedium();
                      showRewardedAd(() => secondChance());
                    }}
                    style={{
                      backgroundColor: "#3386EC",
                      borderRadius: 999,
                      height: 52,
                      width: "100%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      shadowColor: "#3386EC",
                      shadowOpacity: 0.3,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 4 },
                      elevation: 4,
                      marginBottom: 10,
                      gap: 8,
                    }}
                    activeOpacity={0.85}
                  >
                    <Heart size={18} color="#FFFFFF" fill="#FFFFFF" />
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontWeight: "800",
                        fontSize: 16,
                      }}
                    >
                      {t("game.secondChance", "Second Chance")}
                    </Text>
                    {!isPremium && (
                      <View
                        style={{
                          backgroundColor: "rgba(255,255,255,0.22)",
                          borderRadius: 8,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          marginLeft: 2,
                        }}
                      >
                        <Text
                          style={{
                            color: "#FFFFFF",
                            fontSize: 11,
                            fontWeight: "800",
                          }}
                        >
                          AD
                        </Text>
                      </View>
                    )}
                  </MotionButton>

                  {/* Restart Game */}
                  <MotionButton
                    onPress={() => {
                      haptics.impactMedium();
                      restartCurrentGame();
                    }}
                    style={{
                      backgroundColor: "#1E293B",
                      borderRadius: 999,
                      height: 50,
                      width: "100%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 10,
                      gap: 8,
                    }}
                    activeOpacity={0.85}
                  >
                    <RotateCcw size={17} color="#FFFFFF" strokeWidth={2.4} />
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontWeight: "800",
                        fontSize: 16,
                      }}
                    >
                      {t("game.restart", "Restart Game")}
                    </Text>
                  </MotionButton>

                  {/* Home / New Game */}
                  <MotionButton
                    onPress={() => {
                      haptics.selection();
                      handleBackToHome();
                    }}
                    style={{
                      backgroundColor: "#F3F4F6",
                      borderRadius: 999,
                      height: 48,
                      width: "100%",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={{
                        color: "#4B5563",
                        fontWeight: "700",
                        fontSize: 15,
                      }}
                    >
                      {t("game.backToHome", "Back to Home")}
                    </Text>
                  </MotionButton>
                </View>
              </View>
            </Modal>
          )}
        </View>
      )}

      {showRcPaywall && (
        <Modal
          visible={showRcPaywall}
          animationType="slide"
          presentationStyle="fullScreen"
          statusBarTranslucent={true}
          onRequestClose={() => {
            setShowRcPaywall(false);
            if (!hasCompletedOnboarding && pendingOnboardingDiff) {
              completeOnboarding(pendingOnboardingDiff || "Easy");
              setPendingOnboardingDiff(null);
            }
          }}
        >
          <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
            <NativeStatusBar
              barStyle="dark-content"
              translucent={true}
              backgroundColor="transparent"
            />
            <RevenueCatUI.Paywall
              onDismiss={() => {
                setShowRcPaywall(false);
                if (!hasCompletedOnboarding && pendingOnboardingDiff) {
                  completeOnboarding(pendingOnboardingDiff || "Easy");
                  setPendingOnboardingDiff(null);
                }
              }}
              onPurchaseCompleted={({ customerInfo }) => {
                if (!purchaseService.hasActiveEntitlement(customerInfo)) return;
                setPremium(true);
                setShowRcPaywall(false);
                if (!hasCompletedOnboarding && pendingOnboardingDiff) {
                  completeOnboarding(pendingOnboardingDiff || "Easy");
                  setPendingOnboardingDiff(null);
                }
              }}
              onRestoreCompleted={({ customerInfo }) => {
                if (!purchaseService.hasActiveEntitlement(customerInfo)) return;
                setPremium(true);
                setShowRcPaywall(false);
                if (!hasCompletedOnboarding && pendingOnboardingDiff) {
                  completeOnboarding(pendingOnboardingDiff || "Easy");
                  setPendingOnboardingDiff(null);
                }
              }}
            />
          </View>
        </Modal>
      )}

      <Paywall
        visible={showCustomPaywall}
        onClose={() => {
          setShowCustomPaywall(false);
          if (!hasCompletedOnboarding) {
            completeOnboarding(pendingOnboardingDiff || "Easy");
            setPendingOnboardingDiff(null);
          }
        }}
        onSuccess={() => {
          setShowCustomPaywall(false);
          if (!hasCompletedOnboarding) {
            completeOnboarding(pendingOnboardingDiff || "Easy");
            setPendingOnboardingDiff(null);
          }
        }}
      />
      <StatusBar style={screen === "playing" ? "light" : "dark"} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  topBlueSection: {
    width: "100%",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
    // shadowColor: "#1E3A8A",
    // shadowOpacity: 0.18,
    // shadowRadius: 12,
    // shadowOffset: { width: 0, height: 4 },
    // elevation: 8,
  },
  playingWhiteSheet: {
    flex: 1,
    backgroundColor: "#F5F7F9",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  gameContentContainer: {
    width: "100%",
    alignItems: "center",
  },
});
