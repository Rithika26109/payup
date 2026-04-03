import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import type { ViewStyle } from 'react-native';
import { colors, spacing, borderRadius as br } from '@/styles';

interface SkeletonProps {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width, height, borderRadius = br.sm, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surfaceVariant,
          opacity,
        },
        style,
      ]}
      accessibilityLabel="Loading"
    />
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <Skeleton width="100%" height={80} borderRadius={0} />
      <View style={styles.cardBody}>
        <View style={styles.cardInfo}>
          <Skeleton width="60%" height={16} />
          <Skeleton width="30%" height={12} style={styles.mt4} />
        </View>
        <Skeleton width={60} height={16} />
      </View>
    </View>
  );
}

export function SkeletonRow() {
  return (
    <View style={styles.row}>
      <Skeleton width={44} height={44} borderRadius={22} />
      <View style={styles.rowInfo}>
        <Skeleton width="70%" height={16} />
        <Skeleton width="40%" height={12} style={styles.mt4} />
      </View>
    </View>
  );
}

export function SkeletonAvatar({ size = 44 }: { size?: number }) {
  return <Skeleton width={size} height={size} borderRadius={size / 2} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: br.lg,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardBody: {
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: br.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  rowInfo: {
    flex: 1,
  },
  mt4: {
    marginTop: 4,
  },
});
