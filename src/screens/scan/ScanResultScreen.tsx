import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput, IconButton } from 'react-native-paper';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import { useAuthStore } from '@/stores/authStore';
import type { ExpenseItem } from '@/types';
import { colors, spacing } from '@/styles';

type Nav = NativeStackNavigationProp<GroupStackParamList, 'ScanResult'>;
type Route = RouteProp<GroupStackParamList, 'ScanResult'>;

export default function ScanResultScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId } = route.params;
  const { firebaseUid } = useAuthStore();
  const { setDraft } = useExpenseStore();

  // TODO: Replace with actual OCR results from Mindee Cloud Function
  const [items, setItems] = useState<Array<{ name: string; price: string }>>([
    { name: 'Sample Item 1', price: '100' },
    { name: 'Sample Item 2', price: '200' },
  ]);
  const [isScanning] = useState(false);

  const addItem = () => {
    setItems([...items, { name: '', price: '' }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: 'name' | 'price', value: string) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const total = items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);

  const handleUseItems = () => {
    const validItems = items.filter((i) => i.name.trim() && parseFloat(i.price) > 0);
    if (validItems.length === 0) {
      Alert.alert('No Items', 'Please add at least one item with a name and price.');
      return;
    }

    const expenseItems: ExpenseItem[] = validItems.map((item) => ({
      name: item.name.trim(),
      price: parseFloat(item.price),
      splitType: 'all',
      assignedTo: [],
      gstRate: 0,
      gstAmount: 0,
    }));

    setDraft({
      title: 'Scanned Bill',
      description: '',
      paidBy: firebaseUid ? { [firebaseUid]: total } : {},
      items: expenseItems,
      billPhotoURL: null,
    });

    navigation.navigate('ItemSplit', { groupId });
  };

  if (isScanning) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.scanningState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.scanningText}>Scanning your bill...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={items}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.hint}>Edit items if the scan missed anything</Text>
        }
        renderItem={({ item, index }) => (
          <View
            style={styles.itemRow}
            accessibilityLabel={`Item ${index + 1}: ${item.name || 'unnamed'}, ${item.price ? `${item.price} rupees` : 'no price'}`}
          >
            <TextInput
              mode="outlined"
              placeholder="Item name"
              value={item.name}
              onChangeText={(v) => updateItem(index, 'name', v)}
              style={styles.nameInput}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
              dense
              accessibilityLabel={`Item ${index + 1} name`}
            />
            <TextInput
              mode="outlined"
              placeholder="₹"
              value={item.price}
              onChangeText={(v) => updateItem(index, 'price', v)}
              keyboardType="decimal-pad"
              style={styles.priceInput}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
              dense
              accessibilityLabel={`Item ${index + 1} price in rupees`}
            />
            <IconButton
              icon="close"
              size={20}
              onPress={() => removeItem(index)}
              accessibilityLabel={`Remove item ${index + 1}`}
            />
          </View>
        )}
        ListFooterComponent={
          <Pressable style={styles.addRow} onPress={addItem}>
            <Text style={styles.addText}>+ Add missing item</Text>
          </Pressable>
        }
      />

      <View style={styles.footer}>
        <Text style={styles.totalText}>Total: ₹{total.toFixed(2)}</Text>
        <Button
          mode="contained"
          onPress={handleUseItems}
          buttonColor={colors.primary}
          contentStyle={styles.buttonContent}
          style={styles.useButton}
        >
          Use These Items
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
  hint: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.md },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  nameInput: { flex: 2, backgroundColor: colors.surface },
  priceInput: { flex: 1, backgroundColor: colors.surface },
  addRow: { padding: spacing.md, alignItems: 'center' },
  addText: { fontSize: 16, fontWeight: '500', color: colors.primary },
  scanningState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  scanningText: { fontSize: 18, color: colors.textSecondary },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  totalText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  useButton: { borderRadius: 12 },
  buttonContent: { height: 48 },
});
