/**
 * Ad Configuration — Central control for all ad placements.
 *
 * TOGGLE ADS:
 *   - Set ADS_ENABLED = false to kill ALL ads globally.
 *   - Set individual placements to false in AD_PLACEMENTS to disable specific spots.
 *   - Premium users are auto-excluded via useSubscriptionStore().isPremium.
 *
 * AD UNIT IDS:
 *   - Replace the TestIds values with real ad unit IDs from your AdMob dashboard
 *     before publishing. Never ship with test IDs.
 */
import { TestIds } from 'react-native-google-mobile-ads';

// ─── Global Kill Switch ──────────────────────────────────────────────────────
export const ADS_ENABLED = true;

// ─── Ad Unit IDs ─────────────────────────────────────────────────────────────
// In production, replace these with real AdMob ad unit IDs.
// Consider loading from environment/remote config for flexibility.
export const AD_UNIT_IDS = {
  BANNER: TestIds.BANNER,
  INTERSTITIAL: TestIds.INTERSTITIAL,
  REWARDED: TestIds.REWARDED,
} as const;

// ─── Per-Placement Toggles ───────────────────────────────────────────────────
// Disable any placement without removing component code.
export const AD_PLACEMENTS = {
  // Banners (bottom-anchored on high-dwell screens)
  home_banner: true,
  group_dashboard_banner: true,
  activity_feed_banner: true,
  balances_banner: true,

  // Interstitials (natural transition points)
  post_expense_interstitial: true,
  post_settle_interstitial: true,
  post_group_create_interstitial: true,

  // Rewarded
  extra_scan_rewarded: true,
  extra_group_rewarded: true,
  ad_free_hour_rewarded: true,
} as const;

export type AdPlacement = keyof typeof AD_PLACEMENTS;

// ─── Frequency Capping ──────────────────────────────────────────────────────
// Minimum milliseconds between interstitial ads (3 minutes).
export const INTERSTITIAL_COOLDOWN_MS = 3 * 60 * 1000;

// ─── Helpers ────────────────────────────────────────────────────────────────
export function isPlacementEnabled(placement: AdPlacement): boolean {
  return ADS_ENABLED && AD_PLACEMENTS[placement];
}
