import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import type { ExpenseItem, GstRate } from '@/types';
import { calculateGst, itemTotalWithGst, grandTotal } from '@/utils/gstCalculator';
import { formatCurrency } from '@/utils/shareUtils';

type Props = NativeStackScreenProps<GroupStackParamList, 'Gst'>;

const GST_SLABS: GstRate[] = [0, 5, 12, 18];

export default function GstScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { draftExpense, setDraft } = useExpenseStore();

  const [items, setItems] = useState<ExpenseItem[]>(() => draftExpense?.items ?? []);

  const total = useMemo(() => grandTotal(items), [items]);

  const setGstForItem = useCallback((index: number, rate: GstRate) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index] };
      item.gstRate = rate;
      item.gstAmount = calculateGst(item.price, rate);
      updated[index] = item;
      return updated;
    });
  }, []);

  const applyToAll = useCallback((rate: GstRate) => {
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        gstRate: rate,
        gstAmount: calculateGst(item.price, rate),
      })),
    );
  }, []);

  const handleNext = () => {
    if (!draftExpense) return;
    setDraft({ ...draftExpense, items });
    navigation.navigate('SplitPreview', { groupId });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>GST Rates</Text>
        <Text style={styles.subheading}>
          Set GST slab for each item. Tax is added on top of the item price.
        </Text>

        {/* Quick action */}
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => applyToAll(18)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Apply 18 percent GST to all items"
          accessibilityHint="Sets the GST rate to 18 percent for every item"
        >
          <Text style={styles.quickActionText}>Apply 18% to All</Text>
        </TouchableOpacity>

        {items.map((item, index) => {
          const itemTotal = itemTotalWithGst(item);
          const gstAmt = calculateGst(item.price, item.gstRate);

          return (
            <View key={index} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
              </View>

              {/* GST slab chips */}
              <View style={styles.chipRow}>
                {GST_SLABS.map((rate) => {
                  const isActive = item.gstRate === rate;
                  return (
                    <Chip
                      key={rate}
                      mode={isActive ? 'flat' : 'outlined'}
                      selected={isActive}
                      onPress={() => setGstForItem(index, rate)}
                      style={[styles.chip, isActive && styles.chipActive]}
                      textStyle={[styles.chipText, isActive && styles.chipTextActive]}
                      selectedColor={isActive ? colors.textInverse : colors.textSecondary}
                      showSelectedOverlay={false}
                      accessibilityLabel={`${rate} percent GST for ${item.name}`}
                      accessibilityHint={`Sets GST rate to ${rate} percent for this item`}
                      accessibilityState={{ selected: isActive }}
                    >
                      {rate}%
                    </Chip>
                  );
                })}
              </View>

              {/* Item total with GST */}
              <View style={styles.itemFooter}>
                {item.gstRate > 0 && (
                  <Text style={styles.gstLabel}>
                    GST ({item.gstRate}%): +{formatCurrency(gstAmt)}
                  </Text>
                )}
                <Text style={styles.itemTotal}>Total: {formatCurrency(itemTotal)}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Grand Total (incl. GST)</Text>
          <Text style={styles.totalAmount}>{formatCurrency(Math.round(total * 100) / 100)}</Text>
        </View>
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.nextButton}
          contentStyle={styles.nextButtonContent}
          buttonColor={colors.primary}
          textColor={colors.textInverse}
          icon="arrow-right"
          accessibilityLabel="Review split"
          accessibilityHint="Proceeds to review the final split breakdown"
        >
          Review Split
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
  quickAction: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textInverse,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceVariant,
  },
  gstLabel: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginLeft: 'auto',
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
  nextButton: {
    borderRadius: 12,
  },
  nextButtonContent: {
    paddingVertical: spacing.sm,
    flexDirection: 'row-reverse',
  },
});
