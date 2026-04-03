import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import type { ExpenseItem, SplitType } from '@/types';
import { calculateItemSplit } from '@/utils/splitCalculator';
import { formatCurrency } from '@/utils/shareUtils';

type Props = NativeStackScreenProps<GroupStackParamList, 'ItemSplit'>;

interface SplitPillDef {
  type: SplitType;
  label: string;
  color: string;
}

const SPLIT_PILLS: SplitPillDef[] = [
  { type: 'solo', label: 'Just me', color: colors.splitSolo },
  { type: 'all', label: 'Split all', color: colors.splitAll },
  { type: 'custom', label: 'Choose people', color: colors.splitCustom },
];

export default function ItemSplitScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { draftExpense, setDraft } = useExpenseStore();
  const currentGroup = useGroupStore((s) => s.currentGroup);
  const firebaseUid = useAuthStore((s) => s.firebaseUid);

  const memberIds = currentGroup?.memberIds ?? [];
  const members = currentGroup?.members ?? {};

  const [items, setItems] = useState<ExpenseItem[]>(() => draftExpense?.items ?? []);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const updateItemSplit = useCallback(
    (index: number, splitType: SplitType) => {
      setItems((prev) => {
        const updated = [...prev];
        const item = { ...updated[index] };
        item.splitType = splitType;

        if (splitType === 'solo') {
          item.assignedTo = firebaseUid ? [firebaseUid] : memberIds.slice(0, 1);
          setExpandedIndex(null);
        } else if (splitType === 'all') {
          item.assignedTo = [...memberIds];
          setExpandedIndex(null);
        } else {
          // custom — show avatar picker
          if (item.assignedTo.length === 0) {
            item.assignedTo = [...memberIds];
          }
          setExpandedIndex(index);
        }

        updated[index] = item;
        return updated;
      });
    },
    [firebaseUid, memberIds],
  );

  const toggleMember = useCallback((itemIndex: number, memberId: string) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[itemIndex] };
      const current = [...item.assignedTo];
      const idx = current.indexOf(memberId);

      if (idx >= 0) {
        // Don't allow removing the last person
        if (current.length <= 1) return prev;
        current.splice(idx, 1);
      } else {
        current.push(memberId);
      }

      item.assignedTo = current;
      updated[itemIndex] = item;
      return updated;
    });
  }, []);

  // Calculate per-person running totals
  const splitSummary = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const uid of memberIds) {
      totals[uid] = 0;
    }
    for (const item of items) {
      const splits = calculateItemSplit(item, memberIds);
      for (const [uid, amount] of splits) {
        totals[uid] = (totals[uid] || 0) + amount;
      }
    }
    return totals;
  }, [items, memberIds]);

  const handleNext = () => {
    if (!draftExpense) return;
    setDraft({ ...draftExpense, items });
    navigation.navigate('Gst', { groupId });
  };

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Split Items</Text>
        <Text style={styles.subheading}>Choose how each item should be split among the group.</Text>

        {items.map((item, index) => (
          <View key={index} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
              </View>
            </View>

            {/* Split mode pills */}
            <View style={styles.pillRow}>
              {SPLIT_PILLS.map((pill) => {
                const isActive = item.splitType === pill.type;
                return (
                  <TouchableOpacity
                    key={pill.type}
                    style={[
                      styles.pill,
                      isActive
                        ? { backgroundColor: pill.color }
                        : { borderColor: pill.color, borderWidth: 1.5 },
                    ]}
                    onPress={() => updateItemSplit(index, pill.type)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`${pill.label} split for ${item.name}`}
                    accessibilityHint={`Sets the split mode to ${pill.label} for this item`}
                    accessibilityState={{ selected: isActive }}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        isActive ? { color: colors.textInverse } : { color: pill.color },
                      ]}
                    >
                      {pill.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Avatar picker for custom split */}
            {item.splitType === 'custom' && expandedIndex === index && (
              <View style={styles.avatarPicker}>
                <Text style={styles.avatarPickerLabel}>Select members:</Text>
                <View style={styles.avatarRow}>
                  {memberIds.map((uid) => {
                    const member = members[uid];
                    if (!member) return null;
                    const isSelected = item.assignedTo.includes(uid);
                    return (
                      <TouchableOpacity
                        key={uid}
                        style={styles.avatarContainer}
                        onPress={() => toggleMember(index, uid)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={`${member.displayName}${isSelected ? ', selected' : ', not selected'}`}
                        accessibilityHint={`${isSelected ? 'Remove' : 'Add'} ${member.displayName} from the split`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <View style={[styles.avatar, isSelected && styles.avatarSelected]}>
                          {member.photoURL ? (
                            <Image source={{ uri: member.photoURL }} style={styles.avatarImage} />
                          ) : (
                            <Text style={styles.avatarInitials}>
                              {getInitials(member.displayName)}
                            </Text>
                          )}
                          {isSelected && (
                            <View style={styles.checkOverlay}>
                              <Text style={styles.checkMark}>✓</Text>
                            </View>
                          )}
                        </View>
                        <Text
                          style={[styles.avatarName, isSelected && styles.avatarNameSelected]}
                          numberOfLines={1}
                        >
                          {member.displayName.split(' ')[0]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Fixed bottom split summary */}
      <View style={styles.bottomPanel}>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryTitle}>Split Summary</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.summaryRow}
        >
          {memberIds.map((uid) => {
            const member = members[uid];
            if (!member) return null;
            const amount = splitSummary[uid] ?? 0;
            return (
              <View key={uid} style={styles.summaryItem}>
                <View style={styles.summaryAvatar}>
                  <Text style={styles.summaryAvatarText}>{getInitials(member.displayName)}</Text>
                </View>
                <Text style={styles.summaryName} numberOfLines={1}>
                  {member.displayName.split(' ')[0]}
                </Text>
                <Text style={styles.summaryAmount}>
                  {formatCurrency(Math.round(amount * 100) / 100)}
                </Text>
              </View>
            );
          })}
        </ScrollView>
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.nextButton}
          contentStyle={styles.nextButtonContent}
          buttonColor={colors.primary}
          textColor={colors.textInverse}
          icon="arrow-right"
          accessibilityLabel="Next, set GST rates"
          accessibilityHint="Proceeds to set GST rates for each item"
        >
          Next: GST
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
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  itemInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pillRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  avatarPicker: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  avatarPickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  avatarContainer: {
    alignItems: 'center',
    width: 64,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  avatarSelected: {
    borderColor: colors.primary,
    borderWidth: 2.5,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarInitials: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  checkOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textInverse,
  },
  avatarName: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  avatarNameSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  bottomPanel: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  summaryHeader: {
    marginBottom: spacing.sm,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingBottom: spacing.md,
  },
  summaryItem: {
    alignItems: 'center',
    minWidth: 64,
  },
  summaryAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  summaryAvatarText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textInverse,
  },
  summaryName: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  summaryAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  nextButton: {
    borderRadius: 12,
  },
  nextButtonContent: {
    paddingVertical: spacing.sm,
    flexDirection: 'row-reverse',
  },
});
