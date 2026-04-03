/**
 * Ad Service — SDK initialization and global ad state.
 *
 * Call `initializeAds()` once at app startup (in App.tsx).
 * All ad components/hooks check `shouldShowAds()` before rendering.
 */
import mobileAds from 'react-native-google-mobile-ads';
import { ADS_ENABLED } from './adConfig';
import { useSubscriptionStore } from '@/stores/subscriptionStore';

let _initialized = false;

/**
 * Initialize the Google Mobile Ads SDK. Safe to call multiple times — only
 * runs once. Returns immediately if ads are globally disabled.
 */
export async function initializeAds(): Promise<void> {
  if (!ADS_ENABLED || _initialized) return;
  try {
    await mobileAds().initialize();
    _initialized = true;
  } catch {
    // SDK init failure is non-fatal — ads just won't show
  }
}

/**
 * Check whether ads should be shown to the current user.
 * Returns false if:
 *   - Ads are globally disabled
 *   - SDK failed to initialize
 *   - User is premium
 *   - User is in a rewarded ad-free session
 */
export function shouldShowAds(): boolean {
  if (!ADS_ENABLED || !_initialized) return false;
  return !useSubscriptionStore.getState().isAdFree();
}
