import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput, IconButton } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import { useGroupStore } from '@/stores/groupStore';
import type { ExpenseItem } from '@/types';
import { formatCurrency } from '@/utils/shareUtils';

type Props = NativeStackScreenProps<GroupStackParamList, 'AddItems'>;

interface LocalItem {
  id: string;
  name: string;
  priceText: string;
}

let nextId = 1;
function makeId(): string {
  return `item_${Date.now()}_${nextId++}`;
}

export default function AddItemsScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { draftExpense, setDraft } = useExpenseStore();
  const currentGroup = useGroupStore((s) => s.currentGroup);

  const initialItems: LocalItem[] =
    draftExpense && draftExpense.items.length > 0
      ? draftExpense.items.map((item) => ({
          id: makeId(),
          name: item.name,
          priceText: item.price > 0 ? item.price.toString() : '',
        }))
      : [{ id: makeId(), name: '', priceText: '' }];

  const [items, setItems] = useState<LocalItem[]>(initialItems);

  const runningTotal = items.reduce((sum, item) => {
    const price = parseFloat(item.priceText);
    return sum + (isNaN(price) ? 0 : price);
  }, 0);

  const updateItem = useCallback((id: string, field: 'name' | 'priceText', value: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }, []);

  const addItem = useCallback(() => {
    setItems((prev) => [...prev, { id: makeId(), name: '', priceText: '' }]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const handleNext = () => {
    const memberIds = currentGroup?.memberIds ?? [];
    const expenseItems: ExpenseItem[] = items
      .filter((item) => item.name.trim().length > 0 && parseFloat(item.priceText) > 0)
      .map((item) => ({
        name: item.name.trim(),
        price: parseFloat(item.priceText),
        splitType: 'all' as const,
        assignedTo: memberIds,
        gstRate: 0 as const,
        gstAmount: 0,
      }));

    if (expenseItems.length === 0) return;

    const draft = draftExpense ?? {
      title: '',
      description: '',
      paidBy: {},
      items: [],
      billPhotoURL: null,
    };

    setDraft({ ...draft, items: expenseItems });
    navigation.navigate('ItemSplit', { groupId });
  };

  const validItemCount = items.filter(
    (item) => item.name.trim().length > 0 && parseFloat(item.priceText) > 0,
  ).length;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>Add Items</Text>
          <Text style={styles.subheading}>
            Add each item on the bill separately for per-item splitting.
          </Text>

          {items.map((item, index) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemNumber}>
                <Text style={styles.itemNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.itemInputs}>
                <TextInput
                  mode="outlined"
                  placeholder="Item name"
                  value={item.name}
                  onChangeText={(val) => updateItem(item.id, 'name', val)}
                  style={styles.nameInput}
                  outlineColor={colors.border}
                  activeOutlineColor={colors.primary}
                  placeholderTextColor={colors.textTertiary}
                  dense
                  accessibilityLabel={`Item ${index + 1} name`}
                  accessibilityHint="Enter the name of this bill item"
                />
                <TextInput
                  mode="outlined"
                  placeholder="₹ 0"
                  value={item.priceText}
                  onChangeText={(val) => updateItem(item.id, 'priceText', val)}
                  style={styles.priceInput}
                  outlineColor={colors.border}
                  activeOutlineColor={colors.primary}
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  dense
                  left={<TextInput.Affix text="₹" />}
                  accessibilityLabel={`Item ${index + 1} price`}
                  accessibilityHint="Enter the price of this bill item"
                />
              </View>
              <IconButton
                icon="close-circle"
                size={22}
                iconColor={items.length > 1 ? colors.danger : colors.textTertiary}
                onPress={() => removeItem(item.id)}
                disabled={items.length <= 1}
                style={styles.removeButton}
                accessibilityLabel={`Remove item ${index + 1}${item.name ? `, ${item.name}` : ''}`}
                accessibilityHint="Removes this item from the bill"
                accessibilityState={{ disabled: items.length <= 1 }}
              />
            </View>
          ))}

          <Button
            mode="text"
            icon="plus"
            onPress={addItem}
            style={styles.addButton}
            textColor={colors.primary}
            accessibilityLabel="Add another item"
            accessibilityHint="Adds a new empty item row to the bill"
          >
            Add Item
          </Button>
        </ScrollView>

        <View style={styles.bottomBar}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Running Total ({validItemCount} item{validItemCount !== 1 ? 's' : ''})
            </Text>
            <Text style={styles.totalAmount}>{formatCurrency(runningTotal)}</Text>
          </View>
          <Button
            mode="contained"
            onPress={handleNext}
            disabled={validItemCount === 0}
            style={styles.nextButton}
            contentStyle={styles.nextButtonContent}
            buttonColor={colors.primary}
            textColor={colors.textInverse}
            icon="arrow-right"
            accessibilityLabel="Next, split items"
            accessibilityHint="Proceeds to choose how items are split among members"
            accessibilityState={{ disabled: validItemCount === 0 }}
          >
            Next: Split Items
          </Button>
        </View>
      </KeyboardAvoidingView>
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
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  itemNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  itemInputs: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  nameInput: {
    flex: 2,
    backgroundColor: colors.surface,
    fontSize: 14,
  },
  priceInput: {
    flex: 1,
    backgroundColor: colors.surface,
    fontSize: 14,
  },
  removeButton: {
    marginLeft: spacing.xs,
  },
  addButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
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
