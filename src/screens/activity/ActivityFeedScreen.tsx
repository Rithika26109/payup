import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/stores/authStore';
import { useGroupStore } from '@/stores/groupStore';
import { subscribeToActivity } from '@/services/firebase/firestore';
import type { ActivityItem } from '@/types';
import { colors, spacing } from '@/styles';
import { EmptyState, SkeletonRow } from '@/components/ui';
import { BannerAdWrapper } from '@/components/ads';

const ACTIVITY_ICONS: Record<string, string> = {
  expense_added: '🧾',
  expense_edited: '✏️',
  expense_deleted: '🗑️',
  settlement: '✅',
  member_joined: '👋',
  member_left: '👤',
};

export default function ActivityFeedScreen() {
  const { groups, isLoading: groupsLoading } = useGroupStore();
  const { firebaseUid } = useAuthStore();
  const [activities, setActivities] = useState<Array<ActivityItem & { groupName: string }>>([]);

  useEffect(() => {
    if (!groups.length) return;

    const unsubscribes: Array<() => void> = [];

    for (const group of groups) {
      const unsub = subscribeToActivity(group.id, (items) => {
        setActivities((prev) => {
          // Remove old items from this group, add new ones
          const filtered = prev.filter((a) => !items.find((i) => i.id === a.id));
          const withGroup = items.map((i) => ({ ...i, groupName: group.name }));
          const merged = [...filtered, ...withGroup];
          merged.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
          return merged.slice(0, 50); // Keep last 50
        });
      });
      unsubscribes.push(unsub);
    }

    return () => unsubscribes.forEach((u) => u());
  }, [groups]);

  const getTimeAgo = (timestamp: { seconds: number } | null | undefined): string => {
    if (!timestamp?.seconds) return '';
    const diff = Date.now() / 1000 - timestamp.seconds;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const renderItem = ({ item }: { item: ActivityItem & { groupName: string } }) => (
    <View
      style={styles.activityRow}
      accessibilityLabel={`${item.actorName || 'Someone'} ${item.description}, ${item.groupName}, ${getTimeAgo(item.createdAt)}`}
    >
      <Text style={styles.icon}>{ACTIVITY_ICONS[item.type] || '📌'}</Text>
      <View style={styles.activityInfo}>
        <Text style={styles.activityText}>
          <Text style={styles.actorName}>{item.actorName || 'Someone'}</Text> {item.description}
        </Text>
        <View style={styles.activityMeta}>
          <Text style={styles.groupBadge}>{item.groupName}</Text>
          <Text style={styles.timeAgo}>{getTimeAgo(item.createdAt)}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.header}>Activity</Text>
      {groupsLoading && activities.length === 0 ? (
        <View style={styles.skeletonContainer}>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      ) : activities.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="No activity yet"
          subtitle="Actions from your groups will appear here"
        />
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
      {/* Ad Banner */}
      <BannerAdWrapper placement="activity_feed_banner" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  list: { paddingHorizontal: spacing.lg },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  icon: { fontSize: 20, marginRight: spacing.md, marginTop: 2 },
  activityInfo: { flex: 1 },
  activityText: { fontSize: 15, color: colors.textPrimary, lineHeight: 22 },
  actorName: { fontWeight: '600' },
  activityMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: spacing.sm },
  groupBadge: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.primary,
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeAgo: { fontSize: 12, color: colors.textTertiary },
  skeletonContainer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
});
