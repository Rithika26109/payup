/**
 * BannerAdWrapper — Drop-in banner ad component.
 *
 * Usage:
 *   <BannerAdWrapper placement="home_banner" />
 *
 * Renders nothing if:
 *   - Ads are globally disabled
 *   - This placement is disabled
 *   - User is premium
 *   - Ad fails to load
 */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useSubscriptionStore } from '@/stores/subscriptionStore';
import { AD_UNIT_IDS, isPlacementEnabled, ADS_ENABLED } from '@/services/ads/adConfig';
import type { AdPlacement } from '@/services/ads/adConfig';

interface BannerAdWrapperProps {
  placement: AdPlacement;
  size?: BannerAdSize;
}

export default function BannerAdWrapper({
  placement,
  size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
}: BannerAdWrapperProps) {
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const isAdFree = useSubscriptionStore((s) => s.isAdFree);
  const [hasError, setHasError] = useState(false);

  if (!ADS_ENABLED || !isPlacementEnabled(placement) || isPremium || isAdFree() || hasError) {
    return null;
  }

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={AD_UNIT_IDS.BANNER}
        size={size}
        onAdFailedToLoad={() => setHasError(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
});
