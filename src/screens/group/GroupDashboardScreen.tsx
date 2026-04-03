import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GroupStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/stores/authStore';
import { useGroupStore } from '@/stores/groupStore';
import { useExpenseStore } from '@/stores/expenseStore';
import { colors, spacing } from '@/styles';
import { formatCurrency } from '@/utils/shareUtils';
import { EmptyState, Skeleton, SkeletonAvatar, SkeletonRow, SwipeableRow } from '@/components/ui';
import type { Expense } from '@/types';
import { BannerAdWrapper } from '@/components/ads';

type DashboardNav = NativeStackNavigationProp<GroupStackParamList, 'GroupDashboard'>;
type DashboardRoute = RouteProp<GroupStackParamList, 'GroupDashboard'>;

export default function GroupDashboardScreen() {
  const navigation = useNavigation<DashboardNav>();
  const route = useRoute<DashboardRoute>();
  const { groupId } = route.params;
  const { firebaseUid } = useAuthStore();
  const { currentGroup, subscribeToCurrentGroup } = useGroupStore();
  const { expenses, subscribeToExpenses, deleteExpense } = useExpenseStore();

  useEffect(() => {
    const unsubGroup = subscribeToCurrentGroup(groupId);
    const unsubExpenses = subscribeToExpenses(groupId);
    return () => {
      unsubGroup();
      unsubExpenses();
    };
  }, [groupId, subscribeToCurrentGroup, subscribeToExpenses]);

  if (!currentGroup) {
    return (
      <SafeAreaView style={styles.container}>
        <View>
          <Skeleton width="100%" height={120} borderRadius={0} />
          <View style={styles.body}>
            <Skeleton width="60%" height={28} style={styles.skeletonSpacing} />
            <View style={styles.membersRow}>
              <SkeletonAvatar />
              <SkeletonAvatar />
              <SkeletonAvatar />
            </View>
            <View style={styles.skeletonSpacing}>
              <SkeletonRow />
              <SkeletonRow />
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const members = Object.entries(currentGroup.members || {});
  const debts = currentGroup.simplifiedDebts || {};

  // Compute debts relevant to current user
  const myDebts: Array<{ uid: string; name: string; amount: number; iOwe: boolean }> = [];
  if (firebaseUid) {
    // What I owe others
    const iOwe = debts[firebaseUid];
    if (iOwe) {
      for (const [creditorId, amount] of Object.entries(iOwe)) {
        const name = currentGroup.members[creditorId]?.displayName || 'Unknown';
        myDebts.push({ uid: creditorId, name, amount, iOwe: true });
      }
    }
    // What others owe me
    for (const [debtorId, creditors] of Object.entries(debts)) {
      if (debtorId === firebaseUid) continue;
      if (creditors[firebaseUid]) {
        const name = currentGroup.members[debtorId]?.displayName || 'Unknown';
        myDebts.push({ uid: debtorId, name, amount: creditors[firebaseUid], iOwe: false });
      }
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Group Header */}
        {currentGroup.coverPhotoURL ? (
          <Image source={{ uri: currentGroup.coverPhotoURL }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Text style={styles.coverText}>{currentGroup.name.charAt(0).toUpperCase()}</Text>
          </View>
        )}

        <View style={styles.body}>
          <Text style={styles.groupName}>{currentGroup.name}</Text>

          {/* Members */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Members</Text>
              <Pressable
                onPress={() => navigation.navigate('AddMembers', { groupId })}
                accessibilityRole="button"
                accessibilityLabel="Add member"
              >
                <Text style={styles.addLink}>+ Add</Text>
              </Pressable>
            </View>

            <View style={styles.membersRow}>
              {members.map(([uid, member]) => (
                <View key={uid} style={styles.memberChip}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>
                      {member.displayName?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                  </View>
                  <Text style={styles.memberName} numberOfLines={1}>
                    {uid === firebaseUid ? 'You' : member.displayName}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Balances */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Balances</Text>

            {myDebts.length === 0 ? (
              <View style={styles.balanceEmpty}>
                <Text style={styles.balanceEmptyText}>All settled up!</Text>
              </View>
            ) : (
              myDebts.map((debt, index) => (
                <View key={index} style={styles.debtRow}>
                  <View style={styles.debtInfo}>
                    <Text style={styles.debtText}>
                      {debt.iOwe ? `You owe ${debt.name}` : `${debt.name} owes you`}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.debtAmount,
                      { color: debt.iOwe ? colors.danger : colors.success },
                    ]}
                  >
                    {formatCurrency(debt.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Recent Expenses */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Expenses</Text>
            {expenses.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title="No expenses yet"
                subtitle="Tap 'Add Expense' to get started"
                ctaLabel="Add Expense"
                onCtaPress={() => navigation.navigate('AddExpense', { groupId })}
              />
            ) : (
              expenses.slice(0, 5).map((expense: Expense) => {
                const payerNames = Object.keys(expense.paidBy)
                  .map((uid) =>
                    uid === firebaseUid
                      ? 'You'
                      : currentGroup.members[uid]?.displayName || 'Someone',
                  )
                  .join(', ');
                const isCreator = expense.createdBy === firebaseUid;

                return (
                  <SwipeableRow
                    key={expense.id}
                    enabled={isCreator}
                    onDelete={() => {
                      Alert.alert(
                        'Delete Expense',
                        `Delete "${expense.title}"? This cannot be undone.`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => deleteExpense(groupId, expense.id, expense.totalAmount),
                          },
                        ],
                      );
                    }}
                  >
                    <View style={styles.expenseRow}>
                      <View style={styles.expenseInfo}>
                        <Text style={styles.expenseTitle} numberOfLines={1}>
                          {expense.title}
                        </Text>
                        <Text style={styles.expenseMeta}>Paid by {payerNames}</Text>
                      </View>
                      <Text style={styles.expenseAmount}>
                        {formatCurrency(expense.totalAmount)}
                      </Text>
                    </View>
                  </SwipeableRow>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      {/* Ad Banner */}
      <BannerAdWrapper placement="group_dashboard_banner" />

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <Button
          mode="contained"
          icon="plus"
          onPress={() => navigation.navigate('AddExpense', { groupId })}
          style={styles.actionButton}
          buttonColor={colors.primary}
          contentStyle={styles.actionButtonContent}
        >
          Add Expense
        </Button>
        <Button
          mode="outlined"
          icon="check-circle-outline"
          onPress={() => navigation.navigate('Balances', { groupId })}
          style={styles.actionButton}
          textColor={colors.primary}
          contentStyle={styles.actionButtonContent}
        >
          Settle Up
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  skeletonSpacing: {
    marginTop: spacing.lg,
  },
  scroll: {
    paddingBottom: 100,
  },
  cover: {
    height: 120,
    width: '100%',
  },
  coverPlaceholder: {
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverText: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.textInverse,
    opacity: 0.4,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  groupName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  addLink: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  membersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  memberChip: {
    alignItems: 'center',
    width: 56,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  memberAvatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textInverse,
  },
  memberName: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  balanceEmpty: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
  },
  balanceEmptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.success,
  },
  debtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  debtInfo: {
    flex: 1,
  },
  debtText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  debtAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  expenseInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  expenseMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
  },
  actionButtonContent: {
    height: 48,
  },
});
