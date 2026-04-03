import React from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import { useAuthStore } from '@/stores/authStore';
import { useGroupStore } from '@/stores/groupStore';
import { useSubscriptionStore } from '@/stores/subscriptionStore';
import { signOut } from '@/services/firebase/auth';
import { colors, spacing } from '@/styles';
import { useRewardedAd } from '@/components/ads';

export default function ProfileScreen() {
  const { user, reset: resetAuth } = useAuthStore();
  const { reset: resetGroups } = useGroupStore();
  const { isPremium, grantAdFreeHour } = useSubscriptionStore();
  const { showRewardedAd, isLoaded: rewardedAdLoaded } = useRewardedAd('ad_free_hour_rewarded');

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          resetAuth();
          resetGroups();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.header}>Profile</Text>

      <View style={styles.profileCard}>
        {user?.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>
              {user?.displayName?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
        )}
        <Text style={styles.name}>{user?.displayName || 'User'}</Text>
        {user?.email && <Text style={styles.email}>{user.email}</Text>}
        {user?.upiId && (
          <View style={styles.upiRow}>
            <Text style={styles.upiLabel}>UPI</Text>
            <Text style={styles.upiId}>{user.upiId}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>

        {/* Phase 1: Premium model deferred to second cut
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Plan</Text>
          <Text style={styles.infoValue}>{user?.isPremium ? 'Premium' : 'Free'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Bill Scans Used</Text>
          <Text style={styles.infoValue}>
            {user?.scanCount || 0} / {user?.isPremium ? '∞' : '5'}
          </Text>
        </View>
        */}
      </View>

      <View style={styles.footer}>
        <Button
          mode="outlined"
          onPress={handleSignOut}
          textColor={colors.danger}
          style={styles.signOutButton}
          accessibilityLabel="Sign out"
        >
          Sign Out
        </Button>

        {!isPremium && (
          <Button
            mode="contained"
            icon="play-circle-outline"
            onPress={() =>
              showRewardedAd(() => {
                grantAdFreeHour();
                Alert.alert('Ads removed!', 'Enjoy ad-free usage for the next hour.');
              })
            }
            disabled={!rewardedAdLoaded}
            buttonColor={colors.primary}
            style={styles.rewardedAdButton}
            accessibilityLabel="Watch ad to remove ads for 1 hour"
          >
            Watch Ad — Remove Ads for 1hr
          </Button>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.lg,
  },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: spacing.md },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: colors.textInverse },
  name: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  email: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  upiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  upiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  upiId: { fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
  section: { marginHorizontal: spacing.lg, marginBottom: spacing.lg },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  infoLabel: { fontSize: 16, color: colors.textPrimary },
  infoValue: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  footer: { paddingHorizontal: spacing.lg, marginTop: 'auto', paddingBottom: spacing.xl },
  signOutButton: { borderColor: colors.danger, borderRadius: 12 },
  rewardedAdButton: { borderRadius: 12, marginTop: spacing.sm },
});
