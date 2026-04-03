import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput, IconButton } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useExpenseStore } from '@/stores/expenseStore';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';

type Props = NativeStackScreenProps<GroupStackParamList, 'AddExpense'>;

export default function AddExpenseScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { draftExpense, setDraft } = useExpenseStore();
  const currentGroup = useGroupStore((s) => s.currentGroup);
  const firebaseUid = useAuthStore((s) => s.firebaseUid);

  const [title, setTitle] = useState(draftExpense?.title ?? '');
  const [description, setDescription] = useState(draftExpense?.description ?? '');

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const currentUserName =
    firebaseUid && currentGroup?.members?.[firebaseUid]?.displayName
      ? currentGroup.members[firebaseUid].displayName
      : 'You';

  useEffect(() => {
    if (!draftExpense) {
      setDraft({
        title: '',
        description: '',
        paidBy: firebaseUid ? { [firebaseUid]: 0 } : {},
        items: [],
        billPhotoURL: null,
      });
    }
  }, []);

  const handleNext = () => {
    const draft = draftExpense ?? {
      title: '',
      description: '',
      paidBy: firebaseUid ? { [firebaseUid]: 0 } : {},
      items: [],
      billPhotoURL: null,
    };
    setDraft({ ...draft, title: title.trim(), description });
    navigation.navigate('AddItems', { groupId });
  };

  const isTitleValid = title.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>New Expense</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            mode="outlined"
            placeholder="e.g. Dinner at Taj"
            value={title}
            onChangeText={setTitle}
            style={styles.textInput}
            outlineColor={colors.border}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.textTertiary}
            accessibilityLabel="Expense title"
            accessibilityHint="Enter a title for this expense"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.dateRow}>
            <IconButton
              icon="calendar"
              size={20}
              iconColor={colors.primary}
              accessibilityLabel="Calendar icon"
            />
            <Text style={styles.dateText} accessibilityLabel={`Expense date: ${formattedDate}`}>
              {formattedDate}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Paid by</Text>
          <TouchableOpacity
            style={styles.paidByCard}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`Paid by ${currentUserName}`}
            accessibilityHint="Tap to change who paid for this expense"
          >
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{currentUserName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.paidByInfo}>
              <Text style={styles.paidByName}>{currentUserName}</Text>
              <Text style={styles.paidByHint}>Tap to change payer</Text>
            </View>
            <IconButton
              icon="chevron-right"
              size={20}
              iconColor={colors.textTertiary}
              accessibilityLabel="Change payer"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Description (optional)</Text>
          <TextInput
            mode="outlined"
            placeholder="Add a note..."
            value={description}
            onChangeText={setDescription}
            style={styles.textInput}
            outlineColor={colors.border}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={2}
            accessibilityLabel="Expense description"
            accessibilityHint="Optionally add a note or description for this expense"
          />
        </View>

        <View style={styles.actionsRow}>
          <Button
            mode="outlined"
            icon="camera"
            onPress={() => {}}
            style={styles.actionButton}
            textColor={colors.primary}
            accessibilityLabel="Attach photo of the bill"
            accessibilityHint="Opens camera or photo library to attach a bill photo"
          >
            Attach Photo
          </Button>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Button
          mode="contained"
          onPress={handleNext}
          disabled={!isTitleValid}
          style={styles.nextButton}
          contentStyle={styles.nextButtonContent}
          buttonColor={colors.primary}
          textColor={colors.textInverse}
          icon="plus"
          accessibilityLabel="Add items"
          accessibilityHint="Proceeds to add individual items to this expense"
          accessibilityState={{ disabled: !isTitleValid }}
        >
          Add Items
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
  scrollView: {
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
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: colors.surface,
    fontSize: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingRight: spacing.md,
  },
  dateText: {
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
  },
  paidByCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textInverse,
  },
  paidByInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  paidByName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  paidByHint: {
    fontSize: 13,
    color: colors.textTertiary,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  actionButton: {
    borderColor: colors.primary,
    borderRadius: 8,
  },
  bottomBar: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  nextButton: {
    borderRadius: 12,
  },
  nextButtonContent: {
    paddingVertical: spacing.sm,
  },
});
