import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GroupStackParamList } from '@/navigation/types';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import { colors, spacing } from '@/styles';
import { formatCurrency, shareSettlementSummary } from '@/utils/shareUtils';
import { SkeletonRow } from '@/components/ui';
import { BannerAdWrapper } from '@/components/ads';

type Nav = NativeStackNavigationProp<GroupStackParamList, 'Balances'>;
type Route = RouteProp<GroupStackParamList, 'Balances'>;

interface DebtItem {
  uid: string;
  name: string;
  amount: number;
  upiId: string | null;
  iOwe: boolean;
}

export default function BalancesScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId } = route.params;
  const { currentGroup } = useGroupStore();
  const { firebaseUid } = useAuthStore();

  if (!currentGroup || !firebaseUid) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.list}>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      </SafeAreaView>
    );
  }

  const debts: DebtItem[] = [];
  const allDebts = currentGroup.simplifiedDebts || {};

  // What I owe others
  const myDebts = allDebts[firebaseUid];
  if (myDebts) {
    for (const [creditorId, amount] of Object.entries(myDebts)) {
      const member = currentGroup.members[creditorId];
      debts.push({
        uid: creditorId,
        name: member?.displayName || 'Unknown',
        amount,
        upiId: member?.upiId || null,
        iOwe: true,
      });
    }
  }

  // What others owe me
  for (const [debtorId, creditors] of Object.entries(allDebts)) {
    if (debtorId === firebaseUid) continue;
    if (creditors[firebaseUid]) {
      const member = currentGroup.members[debtorId];
      debts.push({
        uid: debtorId,
        name: member?.displayName || 'Unknown',
        amount: creditors[firebaseUid],
        upiId: member?.upiId || null,
        iOwe: false,
      });
    }
  }

  const handleShare = () => {
    const shareDebts = debts.map((d) => ({
      fromName: d.iOwe ? 'You' : d.name,
      toName: d.iOwe ? d.name : 'You',
      amount: d.amount,
      upiId: d.upiId,
    }));
    shareSettlementSummary(currentGroup.name, shareDebts);
  };

  const renderDebt = ({ item }: { item: DebtItem }) => {
    const debtText = item.iOwe ? `You owe ${item.name}` : `${item.name} owes you`;
    const amountInRupees = `${Math.round(item.amount)} rupees`;
    return (
      <View style={styles.debtCard} accessibilityLabel={`${debtText}, ${amountInRupees}`}>
        <View style={styles.debtAvatar}>
          <Text style={styles.debtAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.debtInfo}>
          <Text style={styles.debtText}>{debtText}</Text>
          <Text style={[styles.debtAmount, { color: item.iOwe ? colors.danger : colors.success }]}>
            {formatCurrency(item.amount)}
          </Text>
        </View>
        {item.iOwe && (
          <Button
            mode="contained"
            compact
            onPress={() =>
              navigation.navigate('Settle', {
                groupId,
                toUid: item.uid,
                amount: item.amount,
              })
            }
            buttonColor={colors.primary}
            style={styles.settleButton}
            accessibilityLabel={`Settle with ${item.name}`}
          >
            Settle
          </Button>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {debts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>All settled up!</Text>
          <Text style={styles.emptySubtitle}>No outstanding balances in this group</Text>
        </View>
      ) : (
        <FlatList
          data={debts}
          keyExtractor={(item) => `${item.uid}-${item.iOwe}`}
          renderItem={renderDebt}
          contentContainerStyle={styles.list}
        />
      )}

      {/* Ad Banner */}
      <BannerAdWrapper placement="balances_banner" />

      {debts.length > 0 && (
        <View style={styles.footer}>
          <Button
            mode="outlined"
            icon="share-variant"
            onPress={handleShare}
            textColor={colors.primary}
            accessibilityLabel="Share balances on WhatsApp"
          >
            Share on WhatsApp
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
  debtCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  debtAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  debtAvatarText: { fontSize: 18, fontWeight: '600', color: colors.textInverse },
  debtInfo: { flex: 1 },
  debtText: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  debtAmount: { fontSize: 20, fontWeight: '700', marginTop: 2 },
  settleButton: { borderRadius: 8 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: colors.success, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: 16, color: colors.textSecondary },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
});
