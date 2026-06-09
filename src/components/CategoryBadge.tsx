import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CATEGORY_MAP } from '../constants/categories';
import { CategoryType } from '../types/expense';

interface CategoryBadgeProps {
  category: CategoryType;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium';
}

export default function CategoryBadge({
  category,
  selected = false,
  onPress,
  size = 'small',
}: CategoryBadgeProps) {
  const info = CATEGORY_MAP[category];
  if (!info) return null;

  const isSmall = size === 'small';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[
        styles.badge,
        isSmall ? styles.badgeSmall : styles.badgeMedium,
        {
          backgroundColor: selected ? info.color : info.bgColor,
          borderColor: selected ? info.color : info.color + '30',
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          isSmall ? styles.textSmall : styles.textMedium,
          { color: selected ? '#FFFFFF' : info.color },
        ]}
      >
        {info.label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeMedium: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: {
    fontWeight: '600',
  },
  textSmall: {
    fontSize: 11,
  },
  textMedium: {
    fontSize: 14,
  },
});
