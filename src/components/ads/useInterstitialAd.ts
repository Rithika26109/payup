/**
 * useInterstitialAd — Hook to preload and show interstitial ads.
 *
 * Usage:
 *   const { showInterstitial } = useInterstitialAd('post_expense_interstitial');
 *   // After some action completes:
 *   showInterstitial();
 *
 * Features:
 *   - Preloads ad on mount
 *   - Frequency capping (max 1 per INTERSTITIAL_COOLDOWN_MS)
 *   - Auto-reloads after showing
 *   - No-op if premium, disabled placement, or cooldown active
 */
import { useEffect, useRef, useCallback } from 'react';
import { InterstitialAd, AdEventType } from 'react-native-google-mobile-ads';
import { useSubscriptionStore } from '@/stores/subscriptionStore';
import {
  AD_UNIT_IDS,
  INTERSTITIAL_COOLDOWN_MS,
  isPlacementEnabled,
  ADS_ENABLED,
} from '@/services/ads/adConfig';
import type { AdPlacement } from '@/services/ads/adConfig';

// Global timestamp of last interstitial shown (shared across all placements)
let lastInterstitialShownAt = 0;

export function useInterstitialAd(placement: AdPlacement) {
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const adRef = useRef<InterstitialAd | null>(null);
  const loadedRef = useRef(false);

  const enabled = ADS_ENABLED && isPlacementEnabled(placement) && !isPremium;

  const loadAd = useCallback(() => {
    if (!enabled) return;
    loadedRef.current = false;
    const ad = InterstitialAd.createForAdRequest(AD_UNIT_IDS.INTERSTITIAL);

    const unsubLoaded = ad.addAdEventListener(AdEventType.LOADED, () => {
      loadedRef.current = true;
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      loadedRef.current = false;
      // Preload next ad
      loadAd();
    });

    ad.load();
    adRef.current = ad;

    return () => {
      unsubLoaded();
      unsubClosed();
    };
  }, [enabled]);

  useEffect(() => {
    const cleanup = loadAd();
    return cleanup;
  }, [loadAd]);

  const showInterstitial = useCallback(() => {
    if (!enabled || !loadedRef.current || !adRef.current) return;

    const now = Date.now();
    if (now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) return;

    lastInterstitialShownAt = now;
    adRef.current.show();
  }, [enabled]);

  return { showInterstitial };
}
