import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing } from '@/theme';
import { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import { splitsToRecord } from '@/utils/splitCalculator';
import { grandTotal } from '@/utils/gstCalculator';
import { formatCurrency } from '@/utils/shareUtils';

type Props = NativeStackScreenProps<GroupStackParamList, 'SplitPreview'>;

export default function SplitPreviewScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { draftExpense } = useExpenseStore();
  const currentGroup = useGroupStore((s) => s.currentGroup);
  const firebaseUid = useAuthStore((s) => s.firebaseUid);

  const memberIds = currentGroup?.memberIds ?? [];
  const members = currentGroup?.members ?? {};
  const items = draftExpense?.items ?? [];

  const total = useMemo(() => grandTotal(items), [items]);

  const splits = useMemo(
    () => splitsToRecord(items, memberIds),
    [items, memberIds]
  );

  // Determine who paid and how much
  const paidBy = draftExpense?.paidBy ?? {};
  const payerUid = Object.keys(paidBy).length > 0 ? Object.keys(paidBy)[0] : firebaseUid;
  const totalPaid = total; // For now, current user paid the full amount

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleConfirm = () => {
    // Phase 3c will add Firestore save here
    navigation.navigate('GroupDashboard', { groupId });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.heading}>Split Preview</Text>
        <Text style={styles.subheading}>
          Review the final breakdown before saving.
        </Text>

        {/* Expense title */}
        {draftExpense?.title ? (
          <View style={styles.titleCard}>
            <Text style={styles.expenseTitle}>{draftExpense.title}</Text>
            <Text style={styles.expenseTotal}>{formatCurrency(Math.round(total * 100) / 100)}</Text>
          </View>
        ) : null}

        {/* Per-person breakdown */}
        <Text style={styles.sectionLabel}>Per Person</Text>

        {memberIds.map((uid) => {
          const member = members[uid];
          if (!member) return null;

          const share = splits[uid] ?? 0;
          const roundedShare = Math.round(share * 100) / 100;
          const isPayer = uid === payerUid;
          const net = isPayer ? roundedShare - totalPaid : roundedShare;
          const roundedNet = Math.round(net * 100) / 100;

          return (
            <View key={uid} style={styles.personCard}>
              <View style={styles.personRow}>
                <View style={styles.personAvatar}>
                  {member.photoURL ? (
                    <Image
                      source={{ uri: member.photoURL }}
                      style={styles.personAvatarImage}
                    />
                  ) : (
                    <Text style={styles.personAvatarText}>
                      {getInitials(member.displayName)}
                    </Text>
                  )}
                </View>
                <View style={styles.personInfo}>
                  <Text style={styles.personName}>
                    {member.displayName}
                    {uid === firebaseUid ? ' (You)' : ''}
                  </Text>
                  <Text style={styles.personShare}>
                    Share: {formatCurrency(roundedShare)}
                  </Text>
                </View>
              </View>

              <View style={styles.personDetails}>
                {isPayer && (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>
                      Paid {formatCurrency(Math.round(totalPaid * 100) / 100)}
                    </Text>
                  </View>
                )}
                <View
                  style={[
                    styles.netBadge,
                    roundedNet > 0 ? styles.netOwes : styles.netGets,
                  ]}
                >
                  <Text
                    style={[
                      styles.netBadgeText,
                      roundedNet > 0 ? styles.netOwesText : styles.netGetsText,
                    ]}
                  >
                    {roundedNet > 0
                      ? `Owes ${formatCurrency(roundedNet)}`
                      : roundedNet < 0
                      ? `Gets back ${formatCurrency(Math.abs(roundedNet))}`
                      : 'Settled'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* Items summary */}
        <Text style={styles.sectionLabel}>Items ({items.length})</Text>
        {items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemName} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.itemMeta}>
              {item.gstRate > 0 && (
                <Text style={styles.itemGst}>+{item.gstRate}% GST</Text>
              )}
              <Text style={styles.itemPrice}>
                {formatCurrency(
                  Math.round((item.price + (item.gstAmount || 0)) * 100) / 100
                )}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Grand Total</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(Math.round(total * 100) / 100)}
          </Text>
        </View>
        <Button
          mode="contained"
          onPress={handleConfirm}
          style={styles.confirmButton}
          contentStyle={styles.confirmButtonContent}
          buttonColor={colors.success}
          textColor={colors.textInverse}
          icon="check-circle"
        >
          Confirm & Save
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subheading: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  titleCard: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  expenseTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textInverse,
    flex: 1,
    marginRight: spacing.sm,
  },
  expenseTotal: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textInverse,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  personCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  personAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  personAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  personAvatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textInverse,
  },
  personInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  personName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  personShare: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  personDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginLeft: 44 + spacing.md,
  },
  paidBadge: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 6,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  paidBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  netBadge: {
    borderRadius: 6,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  netOwes: {
    backgroundColor: '#FEF2F2',
  },
  netGets: {
    backgroundColor: '#F0FDF4',
  },
  netBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  netOwesText: {
    color: colors.danger,
  },
  netGetsText: {
    color: colors.success,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemGst: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.warning,
    backgroundColor: '#FFFBEB',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
    overflow: 'hidden',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  bottomBar: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  totalLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  confirmButton: {
    borderRadius: 12,
  },
  confirmButtonContent: {
    paddingVertical: spacing.sm,
  },
});
