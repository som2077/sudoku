import Purchases, {
  PurchasesPackage,
  PurchasesOffering,
  CustomerInfo,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import { getRevenueCatApiKey, getRevenueCatTestKey } from '../utils/secrets';
import { useGameStore } from '../store/useGameStore';
import { analyticsService } from './analyticsService';
import { localNotificationScheduler } from './localNotificationScheduler';

export const ENTITLEMENT_ID = 'suduko_king_unlimited';
export const FALLBACK_ENTITLEMENT_ID = 'Premium';

class PurchaseService {
  private isInitialized = false;
  private currentOffering: PurchasesOffering | null = null;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      if (__DEV__) {
        await Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      } else {
        await Purchases.setLogLevel(LOG_LEVEL.INFO);
      }

      const apiKey = getRevenueCatApiKey(Platform.OS);
      Purchases.setLogHandler((logLevel, message) => {
        if (
          message.includes('USER_CANCELED') ||
          message.includes('Purchase was cancelled') ||
          message.includes('PurchaseCancelledError')
        ) {
          return;
        }
        if (__DEV__) {
          console.log(`[RevenueCat ${logLevel}]`, message);
        }
      });

      await Purchases.configure({ apiKey });
      this.isInitialized = true;
      console.log('💳 [RevenueCat] Initialized successfully');

      Purchases.addCustomerInfoUpdateListener((info) => {
        this.handleCustomerInfoUpdate(info);
      });

      await this.checkSubscriptionStatus();
      await this.fetchOfferings();
    } catch (error: any) {
      console.log('ℹ️ [RevenueCat] Initialization note:', error?.message || error);
      // Fail closed if a previous persisted premium state cannot be verified.
      const { checkTrialStatus, setPremium } = useGameStore.getState();
      setPremium(checkTrialStatus());
      // In DEV only: retry with test store key for local testing convenience.
      // In PRODUCTION: never fall back to a test key — real purchases must use
      // the production Google Play key only.
      if (__DEV__) {
        try {
          const fallbackKey = getRevenueCatTestKey();
          if (fallbackKey) {
            console.log('💳 [RevenueCat] DEV: Retrying with test store key...');
            await Purchases.configure({ apiKey: fallbackKey });
            this.isInitialized = true;
            await this.checkSubscriptionStatus();
            await this.fetchOfferings();
          }
        } catch (fallbackErr) {
          console.log('ℹ️ [RevenueCat] DEV fallback key note:', fallbackErr);
        }
      }
    }
  }

  async checkSubscriptionStatus(): Promise<boolean> {
    const { checkTrialStatus, setPremium } = useGameStore.getState();
    const trialActive = checkTrialStatus();

    if (!this.isInitialized) {
      setPremium(trialActive);
      return trialActive;
    }

    try {
      const customerInfo = await Purchases.getCustomerInfo();
      const hasEntitlement = this.hasActiveEntitlement(customerInfo);

      if (hasEntitlement) {
        setPremium(true);
        return true;
      } else {
        setPremium(trialActive);
        return trialActive;
      }
    } catch (err) {
      console.warn('⚠️ [RevenueCat] Failed to fetch customer info:', err);
      // Do not keep a stale persisted premium flag when entitlement state
      // cannot be confirmed. A still-active local trial remains valid.
      setPremium(trialActive);
      return trialActive;
    }
  }

  /**
   * RevenueCat's active entitlement map is the source of truth. A product
   * purchase by itself must not unlock every premium feature.
   */
  hasActiveEntitlement(customerInfo?: CustomerInfo | null): boolean {
    const active = customerInfo?.entitlements?.active || {};
    return Boolean(active[ENTITLEMENT_ID] || active[FALLBACK_ENTITLEMENT_ID]);
  }

  private handleCustomerInfoUpdate(customerInfo: CustomerInfo) {
    const { setPremium, checkTrialStatus } = useGameStore.getState();
    const hasEntitlement = this.hasActiveEntitlement(customerInfo);
    const trialActive = checkTrialStatus();

    if (__DEV__) {
      console.log('💳 [RevenueCat] Customer info updated. Has entitlement:', hasEntitlement, 'Trial active:', trialActive);
    }
    setPremium(hasEntitlement || trialActive);
  }

  async fetchOfferings(): Promise<PurchasesOffering | null> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null) {
        this.currentOffering = offerings.current;
        console.log('💳 [RevenueCat] Offerings loaded:', offerings.current.identifier);
        return offerings.current;
      }
      return null;
    } catch (error) {
      console.log('ℹ️ [RevenueCat] Note fetching offerings:', error);
      return null;
    }
  }

  getCurrentOffering(): PurchasesOffering | null {
    return this.currentOffering;
  }

  async purchasePackage(pkg: PurchasesPackage): Promise<{ success: boolean; userCancelled?: boolean; error?: string }> {
    try {
      analyticsService.logPurchaseStarted(pkg.product.identifier);
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const isSubscribed = this.hasActiveEntitlement(customerInfo);
      
      if (isSubscribed) {
        useGameStore.getState().setPremium(true);
        localNotificationScheduler.cancelTrialReminderNotification().catch(() => {});
        console.log('🎉 [RevenueCat] Purchase successful!');
        analyticsService.logPurchaseSuccess({
          productId: pkg.product.identifier,
          price: pkg.product.price,
          currency: pkg.product.currencyCode,
          source: 'revenuecat',
        });
        analyticsService.setUserProperty('is_premium', 'true');
        return { success: true };
      }
      return { success: false, error: 'Entitlement not unlocked' };
    } catch (error: any) {
      if (error.userCancelled) {
        console.log('ℹ️ [RevenueCat] User cancelled purchase');
        return { success: false, userCancelled: true };
      }
      console.error('❌ [RevenueCat] Purchase failed:', error);
      return { success: false, error: error.message || 'Purchase failed' };
    }
  }

  async restorePurchases(): Promise<{ success: boolean; restored: boolean; error?: string }> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    try {
      const customerInfo = await Purchases.restorePurchases();
      const isSubscribed = this.hasActiveEntitlement(customerInfo);
      const { setPremium, checkTrialStatus } = useGameStore.getState();

      if (isSubscribed) {
        setPremium(true);
        localNotificationScheduler.cancelTrialReminderNotification().catch(() => {});
        analyticsService.logPurchaseRestored();
        analyticsService.setUserProperty('is_premium', 'true');
        return { success: true, restored: true };
      } else {
        const trialActive = checkTrialStatus();
        setPremium(trialActive);
        return { success: true, restored: false };
      }
    } catch (error: any) {
      console.error('❌ [RevenueCat] Restore failed:', error);
      return { success: false, restored: false, error: error.message || 'Restore failed' };
    }
  }

  activateFreeTrial(): void {
    analyticsService.logTrialStarted('paywall', 1.5);
    useGameStore.getState().activateThreeDayTrial();
    const endsAt = useGameStore.getState().trialEndsAt;
    if (endsAt) {
      localNotificationScheduler.scheduleTrialReminderNotification(endsAt).catch(() => {});
    }
  }

  isVip(): boolean {
    const state = useGameStore.getState();
    const trialActive = state.trialEndsAt !== null && state.trialEndsAt > Date.now();
    return Boolean(state.isPremium || trialActive);
  }
}

export const purchaseService = new PurchaseService();
