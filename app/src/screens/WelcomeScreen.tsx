import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Linking,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Text } from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Globe,
  Check,
  X,
  Search,
  ExternalLink,
  RotateCcw,
  Calendar,
} from "lucide-react-native";
import { useTranslation, LanguageMeta } from "../i18n";
import { useGameStore, getDailyDifficulty } from "../store/useGameStore";
import { haptics } from "../utils/haptics";
import { APP_LINKS } from "../constants/links";
import { AppBottomSheet } from "../components/ui/AppBottomSheet";
import { AppGradientBackground } from "../components/AppGradientBackground";
import { purchaseService } from "../services/purchaseService";
import Board from "../components/game/Board";

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onQuickPlay?: () => void;
  onRestorePurchases?: () => Promise<{
    success: boolean;
    restored: boolean;
    error?: string;
  } | void> | void;
}

const getLocalDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// ─────────────────────────────────────────────────────────────────────────────
export default function WelcomeScreen({
  onGetStarted,
  onRestorePurchases,
}: WelcomeScreenProps) {
  const { t, language, supportedLanguages } = useTranslation();
  const updateSetting = useGameStore((s) => s.updateSetting);
  const insets = useSafeAreaInsets();

  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [languageSearch, setLanguageSearch] = useState("");
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null,
  );
  const [restoring, setRestoring] = useState(false);

  // ── Initialize Daily Challenge on Welcome Screen ──
  const todayStr = useMemo(() => getLocalDateString(), []);
  const todayDifficulty = useMemo(
    () => getDailyDifficulty(todayStr),
    [todayStr],
  );

  const formattedDate = useMemo(() => {
    try {
      const d = new Date();
      return d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Today";
    }
  }, []);

  useEffect(() => {
    const state = useGameStore.getState();
    if (
      !state.board ||
      state.board.length !== 81 ||
      state.currentDailyChallenge !== todayStr
    ) {
      state.startDailyChallenge(todayStr);
    }
  }, [todayStr]);

  // ── Auto-Redirect on Complete ──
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

  const completedRedirectRef = useRef(false);
  useEffect(() => {
    if (isGameWon && !completedRedirectRef.current) {
      completedRedirectRef.current = true;
      haptics.success();
      const timer = setTimeout(() => {
        onGetStarted();
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [isGameWon, onGetStarted]);

  // ── Handlers ──
  const handleRestorePurchases = async () => {
    if (restoring) return;
    setRestoring(true);
    haptics.impactLight();
    try {
      let restored = false;
      if (onRestorePurchases) {
        const res = await onRestorePurchases();
        restored =
          res && typeof res === "object" && "restored" in res
            ? Boolean(res.restored)
            : useGameStore.getState().isPremium;
      } else {
        const res = await purchaseService.restorePurchases();
        restored = Boolean(res?.restored);
      }
      if (restored || useGameStore.getState().isPremium) {
        haptics.success();
        Alert.alert(
          "👑 Purchases Restored!",
          "Welcome back! Your Sudoku King Pro access has been successfully restored.",
          [
            {
              text: "Continue to Game",
              onPress: () => {
                haptics.impactMedium();
                onGetStarted();
              },
            },
          ],
        );
      } else {
        Alert.alert(
          "No Active Pro Found",
          "No prior purchases found for this account.",
          [{ text: "OK" }],
        );
      }
    } catch (err: any) {
      Alert.alert(
        "Restore Failed",
        err?.message || "Please check your connection and try again.",
      );
    } finally {
      setRestoring(false);
    }
  };

  const currentLangMeta = useMemo(
    () =>
      supportedLanguages.find((l) => l.code === language) ||
      supportedLanguages[0],
    [language, supportedLanguages],
  );

  const filteredLanguages = useMemo(() => {
    const q = languageSearch.trim().toLowerCase();
    if (!q) return supportedLanguages;
    return supportedLanguages.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [languageSearch, supportedLanguages]);

  const handleSelectLanguage = (code: string) => {
    haptics.selection();
    updateSetting("language", code);
    setLanguageModalVisible(false);
    setLanguageSearch("");
  };

  return (
    <View style={styles.root}>
      <AppGradientBackground>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + 10,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ════════════════════════════════════════════════
            TOP BAR: Language Pill & Restore Button
            ════════════════════════════════════════════════ */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => setLanguageModalVisible(true)}
              style={styles.langPill}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t("settings.language", "Choose Language")}
            >
              <Text style={styles.langPillFlag}>{currentLangMeta.flag}</Text>
              <Text style={styles.langPillText}>
                {currentLangMeta.nativeName}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleRestorePurchases}
              disabled={restoring}
              style={[styles.restoreButton, styles.restorePill]}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t(
                "welcome.restorePurchase",
                "Restore Purchases",
              )}
            >
              {restoring ? (
                <ActivityIndicator size="small" color="#E5E7EB" />
              ) : (
                <RotateCcw size={14} color="#E5E7EB" />
              )}
              <Text style={styles.restorePillText}>
                {restoring
                  ? t("welcome.restoring", "Restoring...")
                  : t("welcome.restorePurchase", "Restore")}
              </Text>
            </TouchableOpacity>
          </View>

          {/* ════════════════════════════════════════════════
            DAILY CHALLENGE HEADER
            ════════════════════════════════════════════════ */}
          <View style={styles.challengeHeader}>
            <View style={styles.dailyBadge}>
              <Calendar size={13} color="#2563EB" />
              <Text style={styles.dailyBadgeText}>
                {t("daily.title", "Daily Challenge")}
              </Text>
              <Text style={styles.dailyBadgeSub}>
                • {formattedDate} • {todayDifficulty}
              </Text>
            </View>
            <Text style={styles.challengeHintText}>
              {t(
                "daily.subtitle",
                "Solve today's puzzle to maintain your streak!",
              )}
            </Text>
          </View>

          {/* ════════════════════════════════════════════════
            PLAYABLE SUDOKU BOARD (Reused with Cell Action Popup)
            ════════════════════════════════════════════════ */}
          <View style={styles.boardContainer}>
            <Board enableCellPopup showScoreBar={false} />
          </View>

          {/* ════════════════════════════════════════════════
            BOTTOM SECTION: Get Started & Legal Notice
            ════════════════════════════════════════════════ */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              onPress={() => {
                haptics.impactMedium();
                onGetStarted();
              }}
              style={styles.ctaButton}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>
                {t("welcome.getStarted", "Get Started")}
              </Text>
            </TouchableOpacity>

            <Text style={styles.legalNotice}>
              {t(
                "welcome.termsNoticePre",
                "By getting started, you check our ",
              )}
              <Text
                style={styles.legalLink}
                onPress={() => setLegalModal("terms")}
              >
                {t("settings.terms", "Terms of Service")}
              </Text>
              {t("welcome.termsNoticeMid", " and acknowledge our ")}
              <Text
                style={styles.legalLink}
                onPress={() => setLegalModal("privacy")}
              >
                {t("settings.privacy", "Privacy Policy")}
              </Text>
              .
            </Text>
          </View>
        </ScrollView>

        {/* ── Language Switcher Bottom Sheet ── */}
        <AppBottomSheet
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
          maxHeight="82%"
          sheetStyle={{ paddingHorizontal: 20 }}
        >
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Globe size={20} color="#2563EB" />
              <Text style={styles.modalHeaderTitle}>
                {t("settings.language", "Choose Language")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setLanguageModalVisible(false)}
              style={styles.modalCloseBtn}
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
          <View style={styles.searchBar}>
            <Search size={18} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder={t("settings.searchLanguage", "Search language...")}
              placeholderTextColor="#9CA3AF"
              value={languageSearch}
              onChangeText={setLanguageSearch}
              autoCorrect={false}
            />
            {languageSearch.length > 0 && (
              <TouchableOpacity onPress={() => setLanguageSearch("")}>
                <X size={16} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
          <ScrollView
            style={{ maxHeight: 380 }}
            showsVerticalScrollIndicator={false}
          >
            {filteredLanguages.map((l: LanguageMeta) => {
              const isSelected = l.code === language;
              return (
                <TouchableOpacity
                  key={l.code}
                  onPress={() => handleSelectLanguage(l.code)}
                  style={[
                    styles.langOptionRow,
                    isSelected && styles.langOptionRowSelected,
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.langOptionFlag}>{l.flag}</Text>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text
                      style={[
                        styles.langOptionNative,
                        isSelected && styles.langOptionTextSelected,
                      ]}
                    >
                      {l.nativeName}
                    </Text>
                    <Text style={styles.langOptionSub}>
                      {l.name} • {l.region}
                    </Text>
                  </View>
                  {isSelected && (
                    <Check size={20} color="#2563EB" strokeWidth={2.5} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </AppBottomSheet>

        {/* ── Legal Policy Bottom Sheet ── */}
        <AppBottomSheet
          visible={legalModal !== null}
          onClose={() => setLegalModal(null)}
          maxHeight="75%"
          sheetStyle={{ paddingHorizontal: 20 }}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalHeaderTitle}>
              {legalModal === "terms" ? "Terms of Service" : "Privacy Policy"}
            </Text>
            <TouchableOpacity
              onPress={() => setLegalModal(null)}
              style={styles.modalCloseBtn}
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
          <ScrollView
            style={{ maxHeight: 360 }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{ fontSize: 13, color: "#4B5563", lineHeight: 20 }}>
              {legalModal === "terms"
                ? "Welcome to Sudoku King. By using our app, you agree to play fairly and enjoy brain-training puzzles. All puzzles, challenges, and graphics are protected intellectual property. Our app works 100% offline and stores your game progress locally on your device."
                : "Sudoku King respects your personal privacy. We do not sell your personal data. We use local device storage (MMKV) to save your solved puzzles, streaks, and settings."}
            </Text>
            <TouchableOpacity
              style={styles.openBrowserBtn}
              onPress={() => {
                const url =
                  legalModal === "terms"
                    ? APP_LINKS.TERMS_URL
                    : APP_LINKS.PRIVACY_URL;
                Linking.openURL(url).catch(() => {});
              }}
              activeOpacity={0.8}
            >
              <ExternalLink size={14} color="#1D4ED8" />
              <Text style={styles.openBrowserBtnText}>
                {legalModal === "terms"
                  ? "Read Full Terms on Website"
                  : "Read Full Privacy Policy on Website"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </AppBottomSheet>
      </AppGradientBackground>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 12,
  },

  // Top Bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  restoreButton: {},
  restorePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#111118",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  restorePillText: { fontSize: 11, fontWeight: "700", color: "#E5E7EB" },

  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#111118",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  langPillFlag: { fontSize: 13 },
  langPillText: { fontSize: 11, fontWeight: "700", color: "#E5E7EB" },

  // Daily Challenge Header
  challengeHeader: {
    alignItems: "center",
    marginBottom: 8,
    marginTop: 2,
  },
  dailyBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 6,
  },
  dailyBadgeText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#1E40AF",
  },
  dailyBadgeSub: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#2563EB",
  },
  challengeHintText: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },

  // Board Container
  boardContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  // Bottom Section
  bottomSection: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    paddingHorizontal: 12,
    marginTop: 12,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0A0A0F",
    borderRadius: 40,
    paddingVertical: 15,
    width: "100%",
    marginBottom: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },
  legalNotice: {
    fontSize: 11.2,
    color: "#4B5563",
    paddingHorizontal: 7,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 4,
  },
  legalLink: {
    color: "#000000",
    textDecorationLine: "underline",
    fontWeight: "600",
  },

  // Modals
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginLeft: 8,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "BricolageGrotesque_400Regular",
    color: "#111827",
    marginLeft: 8,
    padding: 0,
  },
  langOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 4,
  },
  langOptionRowSelected: { backgroundColor: "#EFF6FF" },
  langOptionFlag: { fontSize: 22 },
  langOptionNative: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  langOptionTextSelected: { color: "#2563EB" },
  langOptionSub: { fontSize: 12, color: "#6B7280", marginTop: 1 },
  openBrowserBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  openBrowserBtnText: { fontSize: 13, fontWeight: "600", color: "#1D4ED8" },
});
