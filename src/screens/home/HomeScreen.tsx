import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Image,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { GroupStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/stores/authStore';
import { useGroupStore } from '@/stores/groupStore';
import { Group } from '@/types';
import { colors, spacing, borderRadius } from '@/theme';
import { formatCurrency } from '@/utils/shareUtils';

type HomeNav = NativeStackNavigationProp<GroupStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeNav>();
  const { user, firebaseUid } = useAuthStore();
  const { groups, isLoading, subscribeToGroups } = useGroupStore();

  useEffect(() => {
    if (!firebaseUid) return;
    const unsubscribe = subscribeToGroups(firebaseUid);
    return unsubscribe;
  }, [firebaseUid, subscribeToGroups]);

  const getMyBalance = (group: Group): number => {
    if (!firebaseUid || !group.simplifiedDebts) return 0;
    let balance = 0;
    for (const debtorId of Object.keys(group.simplifiedDebts)) {
      const debts = group.simplifiedDebts[debtorId];
      if (debts && debts[firebaseUid]) {
        balance += debts[firebaseUid];
      }
    }
    const myDebts = group.simplifiedDebts[firebaseUid];
    if (myDebts) {
      for (const amount of Object.values(myDebts)) {
        balance -= amount;
      }
    }
    return balance;
  };

  const getTotalBalance = (): number => {
    return groups.reduce((sum, g) => sum + getMyBalance(g), 0);
  };

  const renderGroupCard = ({ item }: { item: Group }) => {
    const memberCount = item.memberIds.length;
    const balance = getMyBalance(item);

    return (
      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('GroupDashboard', { groupId: item.id })}
      >
        {item.coverPhotoURL ? (
          <Image source={{ uri: item.coverPhotoURL }} style={styles.cardCover} />
        ) : (
          <View style={[styles.cardCover, styles.cardCoverPlaceholder]}>
            <Text style={styles.cardCoverText}>{item.name.charAt(0).toUpperCase()}</Text>
          </View>
        )}

        <View style={styles.cardBody}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.cardMembers}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </Text>
          </View>

          {balance !== 0 && (
            <View style={styles.cardBalance}>
              <Text
                style={[
                  styles.cardBalanceText,
                  { color: balance > 0 ? colors.success : colors.danger },
                ]}
              >
                {balance > 0 ? 'you are owed' : 'you owe'}
              </Text>
              <Text
                style={[
                  styles.cardBalanceAmount,
                  { color: balance > 0 ? colors.success : colors.danger },
                ]}
              >
                {formatCurrency(Math.abs(balance))}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  const totalBalance = getTotalBalance();

  const renderHeader = () => (
    <View>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search bills, friends..."
          placeholderTextColor={colors.textTertiary}
          editable={false}
        />
      </View>

      {/* Balance Banner */}
      <View style={styles.balanceBanner}>
        <View>
          <Text style={styles.balanceLabel}>Your Balance</Text>
          <Text style={styles.balanceAmount}>
            {totalBalance >= 0
              ? `${formatCurrency(Math.abs(totalBalance))} owed to you`
              : `You owe ${formatCurrency(Math.abs(totalBalance))}`}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.primary} />
      </View>

      {/* Quick Split Promo Card */}
      <Pressable
        style={styles.promoCard}
        onPress={() => navigation.navigate('QuickSplit')}
      >
        <View style={styles.promoContent}>
          <Text style={styles.promoTitle}>Quick Split</Text>
          <Text style={styles.promoSubtitle}>
            Split a bill instantly — no sign-up needed
          </Text>
          <View style={styles.promoButton}>
            <Text style={styles.promoButtonText}>Split Now</Text>
          </View>
        </View>
        <View style={styles.promoIconWrap}>
          <Ionicons name="calculator-outline" size={48} color="rgba(255,255,255,0.3)" />
        </View>
      </Pressable>

      {/* Section: Groups */}
      {groups.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Groups</Text>
        </View>
      )}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="people-outline" size={36} color={colors.textTertiary} />
      </View>
      <Text style={styles.emptyTitle}>No groups yet</Text>
      <Text style={styles.emptySubtitle}>
        Create your first group to start splitting bills with friends
      </Text>
      <Pressable
        style={styles.emptyButton}
        onPress={() => navigation.navigate('CreateGroup')}
      >
        <Ionicons name="add" size={20} color={colors.textInverse} />
        <Text style={styles.emptyButtonText}>Create Group</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SplitSmart</Text>
        <Pressable style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={renderGroupCard}
        contentContainerStyle={styles.list}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={isLoading ? null : renderEmptyState}
      />

      {/* FAB */}
      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('CreateGroup')}
      >
        <Ionicons name="add" size={28} color={colors.textInverse} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
    flexGrow: 1,
  },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 22,
    paddingHorizontal: spacing.md,
    height: 44,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },

  // Balance banner
  balanceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 2,
  },
  balanceAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },

  // Promo card
  promoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textInverse,
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: spacing.md,
  },
  promoButton: {
    backgroundColor: colors.textInverse,
    borderRadius: borderRadius.xl,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    alignSelf: 'flex-start',
  },
  promoButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  promoIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.md,
  },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // Group cards
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardCover: {
    height: 80,
    width: '100%',
  },
  cardCoverPlaceholder: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCoverText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textInverse,
    opacity: 0.4,
  },
  cardBody: {
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardMembers: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardBalance: {
    alignItems: 'flex-end',
  },
  cardBalanceText: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardBalanceAmount: {
    fontSize: 16,
    fontWeight: '700',
  },

  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },

  // FAB
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
});
