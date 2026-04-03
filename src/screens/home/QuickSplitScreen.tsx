import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/styles';
import { formatCurrency } from '@/utils/shareUtils';
import type { QuickSplitMode, QuickMember, QuickSplitResult } from '@/utils/quickSplitCalculator';
import {
  splitEqual,
  splitByPercentage,
  splitByCustom,
  splitByShares,
  getCustomTotal,
  getPercentageTotal,
} from '@/utils/quickSplitCalculator';

const SPLIT_MODES: { key: QuickSplitMode; label: string; icon: string }[] = [
  { key: 'equal', label: 'Equal', icon: '=' },
  { key: 'percentage', label: 'Percent', icon: '%' },
  { key: 'custom', label: 'Exact', icon: '#' },
  { key: 'shares', label: 'Shares', icon: ':' },
];

let memberIdCounter = 0;
function nextMemberId(): string {
  memberIdCounter += 1;
  return `temp_${memberIdCounter}`;
}

export default function QuickSplitScreen() {
  const navigation = useNavigation();

  const [totalAmount, setTotalAmount] = useState('');
  const [members, setMembers] = useState<QuickMember[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [splitMode, setSplitMode] = useState<QuickSplitMode>('equal');

  // Store display values as strings so "0" clears naturally when user types
  const [pctInputs, setPctInputs] = useState<Record<string, string>>({});
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [shares, setShares] = useState<Record<string, number>>({});

  const total = parseFloat(totalAmount) || 0;

  // Derive numeric values from string inputs
  const percentages = useMemo(() => {
    const p: Record<string, number> = {};
    for (const [k, v] of Object.entries(pctInputs)) p[k] = parseFloat(v) || 0;
    return p;
  }, [pctInputs]);

  const customAmounts = useMemo(() => {
    const a: Record<string, number> = {};
    for (const [k, v] of Object.entries(customInputs)) a[k] = parseFloat(v) || 0;
    return a;
  }, [customInputs]);

  const addMember = useCallback(() => {
    const name = newMemberName.trim();
    if (!name) return;
    const id = nextMemberId();
    setMembers((prev) => [...prev, { id, name }]);
    setPctInputs((prev) => ({ ...prev, [id]: '' }));
    setCustomInputs((prev) => ({ ...prev, [id]: '' }));
    setShares((prev) => ({ ...prev, [id]: 1 }));
    setNewMemberName('');
  }, [newMemberName]);

  const removeMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setPctInputs((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
    setCustomInputs((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
    setShares((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
  }, []);

  const results: QuickSplitResult[] = useMemo(() => {
    if (members.length === 0 || total <= 0) return [];
    switch (splitMode) {
      case 'equal':
        return splitEqual(total, members);
      case 'percentage':
        return splitByPercentage(total, members, percentages);
      case 'custom':
        return splitByCustom(total, members, customAmounts);
      case 'shares':
        return splitByShares(total, members, shares);
      default:
        return [];
    }
  }, [total, members, splitMode, percentages, customAmounts, shares]);

  const pctTotal = getPercentageTotal(percentages);
  const customTotal = getCustomTotal(customAmounts);

  // When user changes one person's percentage, auto-distribute remainder to others
  const updatePercentage = (id: string, val: string) => {
    const entered = parseFloat(val) || 0;
    const others = members.filter((m) => m.id !== id);
    const remaining = Math.max(0, 100 - entered);

    const newInputs: Record<string, string> = { ...pctInputs, [id]: val };
    if (others.length > 0) {
      const eachPaisa = Math.floor((remaining * 100) / others.length);
      const leftover = Math.round(remaining * 100) - eachPaisa * others.length;
      others.forEach((m, i) => {
        const amt = (eachPaisa + (i === 0 ? leftover : 0)) / 100;
        newInputs[m.id] = amt > 0 ? String(Math.round(amt * 100) / 100) : '';
      });
    }
    setPctInputs(newInputs);
  };

  // When user changes one person's custom amount, auto-distribute remainder to others
  const updateCustomAmount = (id: string, val: string) => {
    const entered = parseFloat(val) || 0;
    const others = members.filter((m) => m.id !== id);
    const remaining = Math.max(0, Math.round((total - entered) * 100));

    const newInputs: Record<string, string> = { ...customInputs, [id]: val };
    if (others.length > 0) {
      const eachPaisa = Math.floor(remaining / others.length);
      const leftover = remaining - eachPaisa * others.length;
      others.forEach((m, i) => {
        const amt = (eachPaisa + (i === 0 ? leftover : 0)) / 100;
        newInputs[m.id] = amt > 0 ? String(Math.round(amt * 100) / 100) : '';
      });
    }
    setCustomInputs(newInputs);
  };

  const updateShares = (id: string, val: string) => {
    setShares((prev) => ({ ...prev, [id]: Math.max(1, parseInt(val, 10) || 1) }));
  };

  const splitPercentageEqually = () => {
    if (members.length === 0) return;
    const eachPct = Math.floor((100 / members.length) * 100) / 100;
    const newInputs: Record<string, string> = {};
    members.forEach((m) => {
      newInputs[m.id] = String(eachPct);
    });
    const remainder = Math.round((100 - eachPct * members.length) * 100) / 100;
    if (members.length > 0) {
      newInputs[members[0].id] = String(Math.round((eachPct + remainder) * 100) / 100);
    }
    setPctInputs(newInputs);
  };

  const getShareText = (): string => {
    if (results.length === 0) return '';
    let text = `Bill Split - ${formatCurrency(total)}\n\n`;
    for (const r of results) {
      text += `${r.memberName}: ${formatCurrency(r.amount)}\n`;
    }
    text += '\nSplit using SplitSmart';
    return text;
  };

  const handleShare = async () => {
    const text = getShareText();
    if (!text) {
      Alert.alert('Nothing to share', 'Add members and an amount first.');
      return;
    }
    try {
      const Linking = await import('expo-linking');
      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(text)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        await Linking.openURL(`sms:?body=${encodeURIComponent(text)}`);
      }
    } catch {
      Alert.alert('Share', getShareText());
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            accessibilityHint="Returns to the previous screen"
          >
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Quick Split</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Total Amount */}
          <View style={styles.amountCard}>
            <Text style={styles.amountLabel}>Total Bill Amount</Text>
            <View style={styles.amountRow}>
              <Text style={styles.rupee}>&#8377;</Text>
              <TextInput
                style={styles.amountInput}
                value={totalAmount}
                onChangeText={setTotalAmount}
                placeholder="0.00"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="decimal-pad"
                autoFocus
                accessibilityLabel="Total bill amount"
                accessibilityHint="Enter the total bill amount to split"
              />
            </View>
          </View>

          {/* Add Members */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Members ({members.length})</Text>
            <View style={styles.addMemberRow}>
              <TextInput
                style={styles.memberInput}
                value={newMemberName}
                onChangeText={setNewMemberName}
                placeholder="Enter name"
                placeholderTextColor={colors.textTertiary}
                onSubmitEditing={addMember}
                returnKeyType="done"
                accessibilityLabel="Member name"
                accessibilityHint="Enter a name and tap Add to include them in the split"
              />
              <Pressable
                style={[styles.addBtn, !newMemberName.trim() && styles.addBtnDisabled]}
                onPress={addMember}
                disabled={!newMemberName.trim()}
                accessibilityRole="button"
                accessibilityLabel="Add member"
                accessibilityHint="Adds the entered name as a member to the split"
                accessibilityState={{ disabled: !newMemberName.trim() }}
              >
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>

            <View style={styles.chipContainer}>
              {members.map((m) => (
                <View key={m.id} style={styles.chip}>
                  <View style={styles.chipAvatar}>
                    <Text style={styles.chipAvatarText}>{m.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.chipName}>{m.name}</Text>
                  <Pressable
                    onPress={() => removeMember(m.id)}
                    hitSlop={8}
                    style={styles.chipRemove}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${m.name}`}
                    accessibilityHint={`Removes ${m.name} from the split`}
                  >
                    <Ionicons name="close" size={12} color={colors.textSecondary} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          {/* Split Mode Selector */}
          {members.length >= 2 && total > 0 && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Split Method</Text>
                <View style={styles.modeRow}>
                  {SPLIT_MODES.map((mode) => (
                    <Pressable
                      key={mode.key}
                      style={[styles.modePill, splitMode === mode.key && styles.modePillActive]}
                      onPress={() => setSplitMode(mode.key)}
                      accessibilityRole="button"
                      accessibilityLabel={`${mode.label} split mode`}
                      accessibilityHint={`Switches to ${mode.label.toLowerCase()} split method`}
                      accessibilityState={{ selected: splitMode === mode.key }}
                    >
                      <Text
                        style={[
                          styles.modePillIcon,
                          splitMode === mode.key && styles.modePillIconActive,
                        ]}
                      >
                        {mode.icon}
                      </Text>
                      <Text
                        style={[
                          styles.modePillLabel,
                          splitMode === mode.key && styles.modePillLabelActive,
                        ]}
                      >
                        {mode.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Percentage inputs */}
              {splitMode === 'percentage' && (
                <View style={styles.section}>
                  <View style={styles.modeHeader}>
                    <Text style={styles.sectionTitle}>Set Percentages</Text>
                    <Pressable
                      onPress={splitPercentageEqually}
                      accessibilityRole="button"
                      accessibilityLabel="Split percentages equally"
                      accessibilityHint="Distributes percentages equally among all members"
                    >
                      <Text style={styles.equalizeBtn}>Split equally</Text>
                    </Pressable>
                  </View>
                  <Text
                    style={[
                      styles.modeHint,
                      Math.abs(pctTotal - 100) > 0.01 && styles.modeHintWarn,
                    ]}
                  >
                    Total: {pctTotal.toFixed(1)}%
                    {Math.abs(pctTotal - 100) > 0.01 ? ' (need 100%)' : ''}
                  </Text>
                  {members.map((m) => (
                    <View key={m.id} style={styles.inputRow}>
                      <Text style={styles.inputLabel} numberOfLines={1}>
                        {m.name}
                      </Text>
                      <View style={styles.inputWrap}>
                        <TextInput
                          style={styles.modeInput}
                          value={pctInputs[m.id] || ''}
                          onChangeText={(v) => updatePercentage(m.id, v)}
                          selectTextOnFocus
                          keyboardType="decimal-pad"
                          placeholder="0"
                          placeholderTextColor={colors.textTertiary}
                          accessibilityLabel={`Percentage for ${m.name}`}
                          accessibilityHint={`Enter the percentage of the bill for ${m.name}`}
                        />
                        <Text style={styles.inputSuffix}>%</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Custom amount inputs */}
              {splitMode === 'custom' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Set Amounts</Text>
                  <Text
                    style={[
                      styles.modeHint,
                      Math.abs(customTotal - total) > 0.01 && styles.modeHintWarn,
                    ]}
                  >
                    Allocated: {formatCurrency(customTotal)} of {formatCurrency(total)}
                    {Math.abs(customTotal - total) > 0.01
                      ? ` (${formatCurrency(Math.abs(total - customTotal))} ${customTotal < total ? 'remaining' : 'over'})`
                      : ''}
                  </Text>
                  {members.map((m) => (
                    <View key={m.id} style={styles.inputRow}>
                      <Text style={styles.inputLabel} numberOfLines={1}>
                        {m.name}
                      </Text>
                      <View style={styles.inputWrap}>
                        <Text style={styles.inputPrefix}>&#8377;</Text>
                        <TextInput
                          style={styles.modeInput}
                          value={customInputs[m.id] || ''}
                          onChangeText={(v) => updateCustomAmount(m.id, v)}
                          selectTextOnFocus
                          keyboardType="decimal-pad"
                          placeholder="0.00"
                          placeholderTextColor={colors.textTertiary}
                          accessibilityLabel={`Amount for ${m.name}`}
                          accessibilityHint={`Enter the exact amount for ${m.name}`}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Shares inputs */}
              {splitMode === 'shares' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Set Shares</Text>
                  <Text style={styles.modeHint}>Higher share = pays more. Default is 1 each.</Text>
                  {members.map((m) => (
                    <View key={m.id} style={styles.inputRow}>
                      <Text style={styles.inputLabel} numberOfLines={1}>
                        {m.name}
                      </Text>
                      <View style={styles.sharesControl}>
                        <Pressable
                          style={styles.sharesBtn}
                          onPress={() =>
                            updateShares(m.id, String(Math.max(1, (shares[m.id] || 1) - 1)))
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Decrease shares for ${m.name}`}
                          accessibilityHint={`Reduces ${m.name}'s share count by one`}
                        >
                          <Ionicons name="remove" size={18} color={colors.primary} />
                        </Pressable>
                        <Text
                          style={styles.sharesValue}
                          accessibilityLabel={`${m.name} has ${shares[m.id] || 1} shares`}
                        >
                          {shares[m.id] || 1}
                        </Text>
                        <Pressable
                          style={styles.sharesBtn}
                          onPress={() => updateShares(m.id, String((shares[m.id] || 1) + 1))}
                          accessibilityRole="button"
                          accessibilityLabel={`Increase shares for ${m.name}`}
                          accessibilityHint={`Increases ${m.name}'s share count by one`}
                        >
                          <Ionicons name="add" size={18} color={colors.primary} />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Results */}
              {results.length > 0 && (
                <View style={styles.resultsCard}>
                  <Text style={styles.resultsTitle}>Split Breakdown</Text>
                  {results.map((r) => (
                    <View key={r.memberId} style={styles.resultRow}>
                      <View style={styles.resultAvatar}>
                        <Text style={styles.resultAvatarText}>
                          {r.memberName.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.resultName}>{r.memberName}</Text>
                      <Text style={styles.resultAmount}>{formatCurrency(r.amount)}</Text>
                    </View>
                  ))}
                  <View style={styles.resultDivider} />
                  <View style={styles.resultRow}>
                    <View style={[styles.resultAvatar, { backgroundColor: colors.primary }]}>
                      <Ionicons name="calculator" size={16} color={colors.textInverse} />
                    </View>
                    <Text style={[styles.resultName, styles.resultBold]}>Total</Text>
                    <Text style={[styles.resultAmount, styles.resultBold]}>
                      {formatCurrency(results.reduce((s, r) => s + r.amount, 0))}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.shareBtn}
                    onPress={handleShare}
                    accessibilityRole="button"
                    accessibilityLabel="Share via WhatsApp"
                    accessibilityHint="Shares the split breakdown via WhatsApp or SMS"
                  >
                    <Ionicons name="logo-whatsapp" size={20} color={colors.textInverse} />
                    <Text style={styles.shareBtnText}>Share via WhatsApp</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}

          {members.length < 2 && total > 0 && (
            <View style={styles.promptCard}>
              <Ionicons name="people-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.promptText}>Add at least 2 members to split the bill</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.lg, paddingBottom: 40 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },

  // Amount card
  amountCard: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  amountLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: spacing.sm,
  },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  rupee: { fontSize: 36, fontWeight: '700', color: colors.textInverse, marginRight: spacing.xs },
  amountInput: { flex: 1, fontSize: 36, fontWeight: '700', color: colors.textInverse, padding: 0 },

  // Section
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },

  // Add member
  addMemberRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  memberInput: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.textPrimary,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnDisabled: { backgroundColor: colors.surfaceVariant },
  addBtnText: { color: colors.textInverse, fontSize: 14, fontWeight: '600' },

  // Chips
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  chipAvatarText: { fontSize: 14, fontWeight: '600', color: colors.textInverse },
  chipName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, marginRight: spacing.xs },
  chipRemove: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Mode selector
  modeRow: { flexDirection: 'row', gap: spacing.sm },
  modePill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  modePillActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  modePillIcon: { fontSize: 20, fontWeight: '700', color: colors.textTertiary, marginBottom: 2 },
  modePillIconActive: { color: colors.primary },
  modePillLabel: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
  modePillLabelActive: { color: colors.primary, fontWeight: '600' },

  // Mode inputs
  modeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  equalizeBtn: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  modeHint: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.md },
  modeHintWarn: { color: colors.warning },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  inputLabel: { flex: 1, fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    width: 120,
  },
  inputPrefix: { fontSize: 16, color: colors.textSecondary, marginRight: 2 },
  inputSuffix: { fontSize: 16, color: colors.textSecondary, marginLeft: 2 },
  modeInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 10,
    textAlign: 'right',
  },

  // Shares
  sharesControl: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sharesBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharesValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    minWidth: 24,
    textAlign: 'center',
  },

  // Results
  resultsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  resultAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  resultAvatarText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  resultName: { flex: 1, fontSize: 14, color: colors.textPrimary },
  resultAmount: { fontSize: 16, fontWeight: '600', color: colors.primary },
  resultBold: { fontWeight: '700' },
  resultDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },

  // Share button
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
    borderRadius: borderRadius.xl,
    paddingVertical: 14,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  shareBtnText: { color: colors.textInverse, fontSize: 16, fontWeight: '600' },

  // Prompt
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  promptText: { flex: 1, fontSize: 14, color: colors.textSecondary },
});
