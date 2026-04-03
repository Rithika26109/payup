import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import type { ViewStyle } from 'react-native';
import { colors } from '@/styles';

interface AvatarProps {
  name: string;
  photoURL?: string | null;
  size?: number;
  backgroundColor?: string;
  textColor?: string;
  style?: ViewStyle;
}

export default function Avatar({
  name,
  photoURL,
  size = 44,
  backgroundColor = colors.primary,
  textColor = colors.textInverse,
  style,
}: AvatarProps) {
  const initial = name?.charAt(0)?.toUpperCase() || '?';
  const fontSize = Math.floor(size * 0.4);
  const borderRadius = size / 2;

  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius,
    backgroundColor,
    alignItems: 'center',
    justifyContent: 'center',
  };

  if (photoURL) {
    return (
      <Image
        source={{ uri: photoURL }}
        style={[{ width: size, height: size, borderRadius }, style as Record<string, unknown>]}
        accessibilityLabel={name}
        accessibilityRole="image"
      />
    );
  }

  return (
    <View style={[containerStyle, style]} accessibilityLabel={name} accessibilityRole="image">
      <Text style={[styles.initial, { fontSize, color: textColor }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  initial: {
    fontWeight: '600',
  },
});
