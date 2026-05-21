import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Transaction } from '../types';
import { formatCurrency, getRelativeDate } from '../utils/formatters';
import { CATEGORY_COLORS } from '../utils/categorizer';

interface Props {
  transaction: Transaction;
}

export function TransactionCard({ transaction }: Props) {
  const color = CATEGORY_COLORS[transaction.category] || CATEGORY_COLORS.Others;

  return (
    <View style={styles.card}>
      <View style={styles.leftSection}>
        <View style={[styles.categoryDot, { backgroundColor: color }]} />
        <View style={styles.infoSection}>
          <Text style={styles.receiver} numberOfLines={1}>
            {transaction.receiver}
          </Text>
          <Text style={styles.meta}>
            {transaction.category} · {transaction.source} · {getRelativeDate(transaction.date)}
          </Text>
        </View>
      </View>
      <Text style={styles.amount}>{formatCurrency(transaction.amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  infoSection: {
    flex: 1,
  },
  receiver: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
  },
  meta: {
    fontSize: 12,
    color: '#B2BEC3',
    marginTop: 2,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3436',
  },
});