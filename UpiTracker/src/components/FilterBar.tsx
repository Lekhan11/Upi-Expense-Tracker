import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Category } from '../types';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';

interface Props {
  activeCategory: Category | 'All';
  onCategoryChange: (cat: Category | 'All') => void;
}

const ALL_CATEGORIES: Array<Category | 'All'> = [
  'All', 'Food', 'Travel', 'Bills', 'Shopping', 'Entertainment', 'Others',
];

export function FilterBar({ activeCategory, onCategoryChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {ALL_CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat}
          style={[styles.chip, activeCategory === cat && styles.chipActive]}
          onPress={() => onCategoryChange(cat)}
          activeOpacity={0.7}
        >
          <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>
            {cat}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    marginRight: Spacing.sm,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.foregroundSecondary,
  },
  chipTextActive: {
    color: Colors.surface,
    fontWeight: FontWeight.semibold,
  },
});
