import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Category } from '../types';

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
    flexDirection: 'row',
    paddingVertical: 8,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#6C5CE7',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#636E72',
  },
  chipTextActive: {
    color: '#FFF',
  },
});