/**
 * useRewardedAd — Hook to preload and show rewarded video ads.
 *
 * Usage:
 *   const { showRewardedAd, isLoaded } = useRewardedAd('extra_scan_rewarded');
 *   // When user taps "Watch ad for reward":
 *   showRewardedAd(() => {
 *     // Grant reward here (e.g., increment scan count)
 *   });
 *
 * Features:
 *   - Preloads ad on mount
 *   - Calls onReward callback only after user earns the reward
 *   - Auto-reloads after showing
 *   - Works for ALL users (premium users unlikely to trigger but allowed)
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { RewardedAd, RewardedAdEventType, AdEventType } from 'react-native-google-mobile-ads';
import { AD_UNIT_IDS, isPlacementEnabled, ADS_ENABLED } from '@/services/ads/adConfig';
import type { AdPlacement } from '@/services/ads/adConfig';

export function useRewardedAd(placement: AdPlacement) {
  const [isLoaded, setIsLoaded] = useState(false);
  const adRef = useRef<RewardedAd | null>(null);
  const onRewardRef = useRef<(() => void) | null>(null);

  const enabled = ADS_ENABLED && isPlacementEnabled(placement);

  const loadAd = useCallback(() => {
    if (!enabled) return;
    setIsLoaded(false);
    const ad = RewardedAd.createForAdRequest(AD_UNIT_IDS.REWARDED);

    const unsubLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setIsLoaded(true);
    });

    const unsubEarned = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      onRewardRef.current?.();
      onRewardRef.current = null;
    });

    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      setIsLoaded(false);
      loadAd();
    });

    ad.load();
    adRef.current = ad;

    return () => {
      unsubLoaded();
      unsubEarned();
      unsubClosed();
    };
  }, [enabled]);

  useEffect(() => {
    const cleanup = loadAd();
    return cleanup;
  }, [loadAd]);

  const showRewardedAd = useCallback(
    (onReward: () => void) => {
      if (!enabled || !isLoaded || !adRef.current) return;
      onRewardRef.current = onReward;
      adRef.current.show();
    },
    [enabled, isLoaded],
  );

  return { showRewardedAd, isLoaded };
}
