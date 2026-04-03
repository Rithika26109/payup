import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput } from 'react-native-paper';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GroupStackParamList } from '@/navigation/types';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import { useSettlementStore } from '@/stores/settlementStore';
import { openUpiPayment } from '@/services/upi/deeplink';
import { colors, spacing } from '@/styles';
import { formatCurrency } from '@/utils/shareUtils';
import { useInterstitialAd } from '@/components/ads';

type Nav = NativeStackNavigationProp<GroupStackParamList, 'Settle'>;
type Route = RouteProp<GroupStackParamList, 'Settle'>;

export default function SettleScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId, toUid, amount } = route.params;
  const { currentGroup } = useGroupStore();
  const { firebaseUid, user } = useAuthStore();
  const { createSettlement } = useSettlementStore();

  const [settleAmount, setSettleAmount] = useState(amount.toFixed(2));
  const [transactionId, setTransactionId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { showInterstitial } = useInterstitialAd('post_settle_interstitial');

  if (!currentGroup || !firebaseUid) return null;

  const payee = currentGroup.members[toUid];
  const payeeName = payee?.displayName || 'Unknown';
  const payeeUpiId = payee?.upiId;

  const handleUpiPayment = async () => {
    if (!payeeUpiId) {
      Alert.alert('No UPI ID', `${payeeName} hasn't set up their UPI ID yet.`);
      return;
    }

    const opened = await openUpiPayment({
      upiId: payeeUpiId,
      name: payeeName,
      amount: parseFloat(settleAmount),
      note: `SplitSmart: ${currentGroup.name}`,
    });

    if (!opened) {
      Alert.alert('UPI Not Available', 'No UPI app found. Please pay manually and mark as cash.');
    }
  };

  const handleConfirm = async (method: 'upi' | 'cash') => {
    setIsSaving(true);
    const result = await createSettlement(groupId, {
      fromUid: firebaseUid,
      fromName: user?.displayName || 'You',
      toUid,
      toName: payeeName,
      amount: parseFloat(settleAmount),
      method,
      transactionId: transactionId || null,
    });

    setIsSaving(false);

    if (result) {
      showInterstitial();
      Alert.alert('Settled!', `Payment of ${formatCurrency(parseFloat(settleAmount))} recorded.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Failed to record settlement. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        {/* Payee Info */}
        <View style={styles.payeeCard}>
          <View style={styles.payeeAvatar}>
            <Text style={styles.payeeAvatarText}>{payeeName.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.payeeName}>{payeeName}</Text>
          {payeeUpiId && <Text style={styles.payeeUpi}>UPI: {payeeUpiId}</Text>}
        </View>

        {/* Amount */}
        <Text style={styles.label}>Amount</Text>
        <TextInput
          mode="outlined"
          value={settleAmount}
          onChangeText={setSettleAmount}
          keyboardType="decimal-pad"
          left={<TextInput.Affix text="₹" />}
          style={styles.amountInput}
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
          accessibilityLabel="Settlement amount in rupees"
        />

        {/* Transaction ID (optional) */}
        <Text style={styles.label}>Transaction ID (optional)</Text>
        <TextInput
          mode="outlined"
          value={transactionId}
          onChangeText={setTransactionId}
          placeholder="GPay/PhonePe reference number"
          style={styles.input}
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
          accessibilityLabel="Transaction ID, optional"
        />

        {/* Actions */}
        <View style={styles.actions}>
          {payeeUpiId && (
            <Button
              mode="contained"
              icon="bank-transfer"
              onPress={handleUpiPayment}
              buttonColor={colors.primary}
              style={styles.actionButton}
              contentStyle={styles.buttonContent}
              accessibilityLabel={`Pay ${payeeName} via UPI`}
            >
              Pay via UPI
            </Button>
          )}

          <Button
            mode="contained"
            icon="check"
            onPress={() => handleConfirm(payeeUpiId ? 'upi' : 'cash')}
            loading={isSaving}
            disabled={isSaving}
            buttonColor={colors.success}
            style={styles.actionButton}
            contentStyle={styles.buttonContent}
            accessibilityLabel="Confirm payment"
          >
            Confirm Payment
          </Button>

          <Button
            mode="outlined"
            icon="cash"
            onPress={() => handleConfirm('cash')}
            loading={isSaving}
            disabled={isSaving}
            textColor={colors.textSecondary}
            style={styles.actionButton}
            contentStyle={styles.buttonContent}
            accessibilityLabel="Mark as cash payment"
          >
            Mark as Cash
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  payeeCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.xl,
  },
  payeeAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  payeeAvatarText: { fontSize: 28, fontWeight: '700', color: colors.textInverse },
  payeeName: { fontSize: 20, fontWeight: '600', color: colors.textPrimary },
  payeeUpi: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  amountInput: { backgroundColor: colors.surface, marginBottom: spacing.sm, fontSize: 24 },
  input: { backgroundColor: colors.surface, marginBottom: spacing.md },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
  actionButton: { borderRadius: 12 },
  buttonContent: { height: 52 },
});
