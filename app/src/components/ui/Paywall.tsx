import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  StatusBar as NativeStatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { X, Check, LockOpen, Bell, Crown, Clock } from "lucide-react-native";
import { Text } from "./Text";
import { PurchasesPackage } from "react-native-purchases";
import { purchaseService } from "../../services/purchaseService";
import { useGameStore } from "../../store/useGameStore";
import { haptics } from "../../utils/haptics";
import { APP_LINKS } from "../../constants/links";

export interface PaywallProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  isLoading?: boolean;
}

// 4-Point Star Sparkle matching reference design
function FourPointStar({
  size = 24,
  color = "#18181B",
  style,
}: {
  size?: number;
  color?: string;
  style?: any;
}) {
  return (
    <View style={style} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M 50 0 Q 50 50 100 50 Q 50 50 50 100 Q 50 50 0 50 Q 50 50 50 0 Z"
          fill={color}
        />
      </Svg>
    </View>
  );
}

export default function Paywall({ visible, onClose, onSuccess }: PaywallProps) {
  const [loading, setLoading] = useState(false);
  const [lifetimePackage, setLifetimePackage] =
    useState<PurchasesPackage | null>(null);

  const trialEndsAt = useGameStore((s) => s.trialEndsAt);
  const hasUsedFreeTrial = useGameStore((s) => s.hasUsedFreeTrial);

  const isTrialActive = Boolean(trialEndsAt && trialEndsAt > Date.now());

  // 36-Hour Live Countdown Timer
  const [countdown, setCountdown] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    formatted: string;
  }>({ hours: 36, minutes: 0, seconds: 0, formatted: "36:00:00" });

  useEffect(() => {
    const updateCountdown = () => {
      if (isTrialActive && trialEndsAt) {
        const rawDiffMs = trialEndsAt - Date.now();
        if (rawDiffMs <= 0) {
          useGameStore.getState().checkTrialStatus();
          setCountdown({
            hours: 0,
            minutes: 0,
            seconds: 0,
            formatted: "00:00:00",
          });
          return;
        }
        // Strict cap at 36 hours maximum
        const diffMs = Math.min(36 * 60 * 60 * 1000, rawDiffMs);
        const totalSec = Math.floor(diffMs / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const pad = (n: number) => String(n).padStart(2, "0");
        setCountdown({
          hours: h,
          minutes: m,
          seconds: s,
          formatted: `${pad(h)}:${pad(m)}:${pad(s)}`,
        });
      } else {
        setCountdown({
          hours: 36,
          minutes: 0,
          seconds: 0,
          formatted: "36:00:00",
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [isTrialActive, trialEndsAt]);

  useEffect(() => {
    if (visible) {
      loadOfferings();
      useGameStore.getState().checkTrialStatus();
    }
  }, [visible]);

  const loadOfferings = async () => {
    try {
      const offering = await purchaseService.fetchOfferings();
      if (
        offering?.availablePackages &&
        offering.availablePackages.length > 0
      ) {
        const pkg =
          offering.availablePackages.find(
            (p) =>
              p.identifier === "$rc_lifetime" || p.packageType === "LIFETIME",
          ) || offering.availablePackages[0];
        setLifetimePackage(pkg);
      }
    } catch (err) {
      console.warn("⚠️ [Paywall] Error loading packages:", err);
    }
  };

  const displayPrice = lifetimePackage?.product?.priceString || "US$2.49";

  // Calculate strikethrough original price (80% off discount calculation in user's local currency)
  const originalPriceString = useMemo(() => {
    if (lifetimePackage?.product?.price) {
      const price = lifetimePackage.product.price;
      const orig = price / 0.2;
      const currencyCode = lifetimePackage.product.currencyCode;
      if (currencyCode) {
        try {
          return new Intl.NumberFormat(undefined, {
            style: "currency",
            currency: currencyCode,
          }).format(orig);
        } catch {
          // Fallback below if Intl formatting fails
        }
      }
      const symbolMatch = displayPrice.match(/^[^\d\s]+/);
      const symbol = symbolMatch ? symbolMatch[0] : "$";
      return `${symbol}${orig.toFixed(2)}`;
    }
    return "US$12.45";
  }, [lifetimePackage, displayPrice]);

  const handleStartFreeTrial = () => {
    haptics.success();
    // 3-Day Free Trial / 36-Hour Free Trial
    purchaseService.activateFreeTrial();
    Alert.alert(
      "🎉 36-Hour Free Trial Activated!",
      "You have unlocked 36 hours of full Sudoku King Pro access with unlimited hints and no ads. No credit card required!",
      [
        {
          text: "Let's Play!",
          onPress: () => {
            if (onSuccess) onSuccess();
            onClose();
          },
        },
      ],
    );
  };

  const handlePurchase = async () => {
    let pkg = lifetimePackage;
    if (!pkg) {
      setLoading(true);
      const offering = await purchaseService.fetchOfferings();
      if (
        offering?.availablePackages &&
        offering.availablePackages.length > 0
      ) {
        pkg =
          offering.availablePackages.find(
            (p) =>
              p.identifier === "$rc_lifetime" || p.packageType === "LIFETIME",
          ) || offering.availablePackages[0];
        setLifetimePackage(pkg);
      }
    }

    if (!pkg) {
      setLoading(false);
      Alert.alert(
        "Store Connection Error",
        "Could not load in-app products from Google Play. Please check your internet connection and ensure Google Play Store is logged in.",
      );
      return;
    }

    setLoading(true);
    haptics.impactMedium();

    try {
      const res = await purchaseService.purchasePackage(pkg);
      if (res.success) {
        haptics.success();
        Alert.alert(
          "👑 Welcome to Sudoku King Pro!",
          "Your purchase was successful!",
        );
        if (onSuccess) onSuccess();
        onClose();
      } else if (!res.userCancelled) {
        Alert.alert(
          "Notice",
          res.error || "Could not complete purchase. Please try again.",
        );
      }
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Purchase failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    haptics.impactLight();
    try {
      const res = await purchaseService.restorePurchases();
      if (res.restored) {
        haptics.success();
        Alert.alert(
          "Success",
          "Your Sudoku King Pro purchases have been successfully restored!",
        );
        if (onSuccess) onSuccess();
        onClose();
      } else {
        Alert.alert(
          "Info",
          "No active Pro purchases were found for this account.",
        );
      }
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to restore purchases.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <NativeStatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <SafeAreaView style={styles.safeArea}>
          {/* Top Bar with 'X' Close Button */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                haptics.selection();
                onClose();
              }}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close offer"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <X size={24} color="#0F172A" strokeWidth={2.4} />
            </TouchableOpacity>

            {isTrialActive && (
              <View style={styles.trialStatusPill}>
                <Clock size={13} color="#EA580C" strokeWidth={2.4} />
                <Text style={styles.trialStatusText}>
                  {`TRIAL: ${countdown.formatted} LEFT`}
                </Text>
              </View>
            )}
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Top Section */}
            <View style={styles.topSection}>
              {/* Title */}
              <Text style={styles.headline}>Your one-time offer</Text>

              {/* Hero Graphic: 80% OFF FOREVER with Sparkle Stars */}
              <View style={styles.heroSection}>
                <View style={styles.heroCardWrapper}>
                  {/* Flanking Sparkles (Left) */}
                  <FourPointStar
                    size={24}
                    color="#64748B"
                    style={[styles.sparkle, { top: 12, left: -26 }]}
                  />
                  <FourPointStar
                    size={42}
                    color="#0F172A"
                    style={[styles.sparkle, { top: 38, left: -38 }]}
                  />
                  <FourPointStar
                    size={16}
                    color="#94A3B8"
                    style={[styles.sparkle, { top: 88, left: -22 }]}
                  />

                  {/* Dark Center Card */}
                  <View style={styles.heroBadge}>
                    <Text style={styles.heroBadgeDiscount}>80% OFF</Text>
                    <Text style={styles.heroBadgeForever}>FOREVER</Text>
                  </View>

                  {/* Flanking Sparkles (Right) */}
                  <FourPointStar
                    size={46}
                    color="#0F172A"
                    style={[styles.sparkle, { top: 10, right: -40 }]}
                  />
                  <FourPointStar
                    size={26}
                    color="#94A3B8"
                    style={[styles.sparkle, { top: 58, right: -28 }]}
                  />
                  <FourPointStar
                    size={16}
                    color="#64748B"
                    style={[styles.sparkle, { top: 90, right: -18 }]}
                  />
                </View>
              </View>

              {/* Price Row: Strikethrough Original + Final US$2.49 */}
              <View style={styles.priceRow}>
                <Text style={styles.strikethroughPrice}>
                  {originalPriceString}
                </Text>
                <Text style={styles.finalPrice}>{displayPrice}</Text>
              </View>

              {/* Urgency Microcopy */}
              <Text style={styles.urgencyText}>
                Once you close your one-time offer, it&apos;s gone!
              </Text>
              <Text style={styles.discountSubtext}>
                Save 80% with lifetime plan
              </Text>
            </View>

            {/* Middle Timeline Section (Matching reference UI) */}
            <View style={styles.timelineSection}>
              {/* Left Vertical Connecting Track (Dual-colored: Orange top, Gray bottom) */}
              <View style={styles.timelineTrackContainer} pointerEvents="none">
                <View style={styles.timelineTrackActive} />
                <View style={styles.timelineTrackInactive} />
              </View>

              {/* Step 1: Today */}
              <View style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineIconBadge,
                    { backgroundColor: "#F59E0B" },
                  ]}
                >
                  <LockOpen size={20} color="#FFFFFF" strokeWidth={2.4} />
                </View>
                <View style={styles.timelineTextCol}>
                  <Text style={styles.timelineTitle}>Today</Text>
                  <Text style={styles.timelineSubtitle}>
                    Unlock all the app&apos;s features: unlimited hints, no ads
                    & all puzzles.
                  </Text>
                </View>
              </View>

              {/* Step 2: In 24 Hours - Reminder */}
              <View style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineIconBadge,
                    { backgroundColor: "#F59E0B" },
                  ]}
                >
                  <Bell size={20} color="#FFFFFF" strokeWidth={2.4} />
                </View>
                <View style={styles.timelineTextCol}>
                  <Text style={styles.timelineTitle}>
                    In 24 Hours - Reminder
                  </Text>
                  <Text style={styles.timelineSubtitle}>
                    We&apos;ll send you a reminder that your 36-hour trial is
                    ending soon.
                  </Text>
                </View>
              </View>

              {/* Step 3: In 36 Hours - Lifetime Deal */}
              <View style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineIconBadge,
                    { backgroundColor: "#0F172A" },
                  ]}
                >
                  <Crown size={20} color="#FFFFFF" strokeWidth={2.4} />
                </View>
                <View style={styles.timelineTextCol}>
                  <Text style={styles.timelineTitle}>
                    In 36 Hours - Lifetime Deal
                  </Text>
                  <Text style={styles.timelineSubtitle}>
                    {`Keep Sudoku King Pro forever for just ${displayPrice} (one-time). No recurring subscription.`}
                  </Text>
                </View>
              </View>
            </View>

            {/* Bottom Section */}
            <View style={styles.bottomSection}>
              {/* Featured Plan Card */}
              <View style={styles.planCard}>
                <View style={styles.planCardBadge}>
                  <Text style={styles.planCardBadgeText}>SUDOKU KING PRO</Text>
                </View>

                <View style={styles.planCardContent}>
                  <View style={styles.planCardLeft}>
                    <Text style={styles.planCardTitle}>Lifetime Plan</Text>
                    <Text style={styles.planCardSubtitle}>
                      One-time purchase - No recurring billing
                    </Text>
                  </View>

                  <View style={styles.planCardRight}>
                    <Text style={styles.planCardPrice}>{displayPrice}</Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons based on trial status */}
              {!hasUsedFreeTrial ? (
                <>
                  <TouchableOpacity
                    style={styles.ctaButton}
                    activeOpacity={0.88}
                    onPress={handleStartFreeTrial}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel="Start 36-Hour Free Trial (3 Days Free) - No Card Needed"
                  >
                    <Text style={styles.ctaButtonText}>
                      Start 36-Hour Free Trial
                    </Text>
                  </TouchableOpacity>

                  {/* Reassurance Badge with Checkmark */}
                  <View style={styles.reassuranceRow}>
                    <Check size={16} color="#0F172A" strokeWidth={2.8} />
                    <Text style={styles.reassuranceText}>
                      No Card Needed • 100% Free for 36 Hours
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.trialLinkBtn}
                    onPress={handlePurchase}
                    activeOpacity={0.7}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#D97706" />
                    ) : (
                      <Text style={styles.trialLinkText}>
                        {`Or Buy Lifetime Directly — ${displayPrice}`}
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              ) : isTrialActive ? (
                <>
                  <TouchableOpacity
                    style={styles.ctaButton}
                    activeOpacity={0.88}
                    onPress={handlePurchase}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.ctaButtonText}>
                        {`Unlock Sudoku King Pro — ${displayPrice}`}
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* Reassurance Badge with Checkmark */}
                  <View style={styles.reassuranceRow}>
                    <Check size={16} color="#0F172A" strokeWidth={2.8} />
                    <Text style={styles.reassuranceText}>
                      No Subscription - Pay Once, Enjoy Forever
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.trialLinkBtn}
                    onPress={() => {
                      haptics.selection();
                      onClose();
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.trialLinkText}>
                      Continue Playing Free Trial
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.ctaButton}
                    activeOpacity={0.88}
                    onPress={handlePurchase}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.ctaButtonText}>
                        {`Unlock Sudoku King Pro — ${displayPrice}`}
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* Reassurance Badge with Checkmark */}
                  <View style={styles.reassuranceRow}>
                    <Check size={16} color="#0F172A" strokeWidth={2.8} />
                    <Text style={styles.reassuranceText}>
                      No Subscription - Pay Once, Enjoy Forever
                    </Text>
                  </View>
                </>
              )}

              {/* Dismiss / Maybe Later */}
              {/* <TouchableOpacity
                style={styles.maybeLaterBtn}
                onPress={() => {
                  haptics.selection();
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.maybeLaterText}>Maybe Later</Text>
              </TouchableOpacity> */}

              {/* Bottom Links: Restore Purchases & Legal */}
              <View style={styles.footerLinks}>
                <TouchableOpacity onPress={handleRestore} disabled={loading}>
                  <Text style={styles.footerLinkText}>Restore Purchases</Text>
                </TouchableOpacity>
                <Text style={styles.footerLinkDivider}>•</Text>
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL(APP_LINKS.TERMS_URL).catch(() => {})
                  }
                >
                  <Text style={styles.footerLinkText}>Terms</Text>
                </TouchableOpacity>
                <Text style={styles.footerLinkDivider}>•</Text>
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL(APP_LINKS.PRIVACY_URL).catch(() => {})
                  }
                >
                  <Text style={styles.footerLinkText}>Privacy</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  trialStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFEDD5",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    gap: 6,
  },
  trialStatusText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#EA580C",
    letterSpacing: 0.4,
  },
  offerCountdownPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    gap: 5,
  },
  offerCountdownPillText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#B45309",
    letterSpacing: 0.3,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 60,
    alignItems: "center",
  },
  topSection: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    alignItems: "center",
  },
  headline: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: 20,
  },
  heroSection: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  heroCardWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  sparkle: {
    position: "absolute",
  },
  heroBadge: {
    width: 196,
    height: 122,
    borderRadius: 22,
    backgroundColor: "#18181B",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  },
  heroBadgeDiscount: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  heroBadgeForever: {
    fontSize: 24,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 1.5,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 10,
    marginBottom: 6,
  },
  strikethroughPrice: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
    textDecorationLine: "line-through",
    letterSpacing: -0.3,
  },
  finalPrice: {
    fontSize: 24,
    fontWeight: "600",
    color: "#475569",
    letterSpacing: -0.3,
  },
  urgencyText: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
    marginBottom: 2,
  },
  discountSubtext: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
  },

  // ── Middle Timeline Section (Matching Reference Screenshot) ──
  timelineSection: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingVertical: 18,
    paddingHorizontal: 24,
    position: "relative",
    gap: 24,
  },
  timelineTrackContainer: {
    position: "absolute",
    left: 41, // aligned with center of timelineIconBadge (24px padding + 19px center - 2px half-width)
    top: 36,
    bottom: 36,
    width: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  timelineTrackActive: {
    height: "50%",
    backgroundColor: "#F59E0B",
  },
  timelineTrackInactive: {
    height: "50%",
    backgroundColor: "#CBD5E1",
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  timelineIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  timelineTextCol: {
    flex: 1,
    marginLeft: 14,
    paddingTop: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
  },
  timelineSubtitle: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
  },

  // ── Bottom Section ──
  bottomSection: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 16,
    alignItems: "center",
  },
  planCard: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: "#0F172A",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    marginBottom: 14,
  },
  planCardBadge: {
    backgroundColor: "#0F172A",
    paddingVertical: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  planCardBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  planCardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  planCardLeft: {
    flex: 1,
    paddingRight: 8,
  },
  planCardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  planCardSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
  },
  planCardRight: {
    alignItems: "flex-end",
  },
  planCardPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  ctaButton: {
    width: "100%",
    backgroundColor: "#18181B",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },
  reassuranceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 6,
  },
  reassuranceText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },

  trialLinkBtn: {
    paddingVertical: 8,
    marginBottom: 4,
  },
  trialLinkText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#D97706",
  },

  maybeLaterBtn: {
    paddingVertical: 8,
    marginBottom: 8,
  },
  maybeLaterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94A3B8",
  },
  footerLinks: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 2,
  },
  footerLinkText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
  footerLinkDivider: {
    fontSize: 11,
    color: "#CBD5E1",
  },
});
