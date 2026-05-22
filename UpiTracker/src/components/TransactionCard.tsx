import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  Utensils,
  Car,
  Receipt,
  ShoppingBag,
  Film,
  MoreHorizontal,
} from 'lucide-react-native';
import { Transaction, Category } from '../types';
import { formatCurrency, getRelativeDate } from '../utils/formatters';
import { CATEGORY_COLORS } from '../utils/categorizer';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';

const CATEGORY_ICON_MAP: Record<Category, React.ReactNode> = {
  Food: <Utensils size={18} color="#FFF" />,
  Travel: <Car size={18} color="#FFF" />,
  Bills: <Receipt size={18} color="#FFF" />,
  Shopping: <ShoppingBag size={18} color="#FFF" />,
  Entertainment: <Film size={18} color="#FFF" />,
  Others: <MoreHorizontal size={18} color="#FFF" />,
};

interface Props {
  transaction: Transaction;
}

export function TransactionCard({ transaction }: Props) {
  const color = CATEGORY_COLORS[transaction.category] || CATEGORY_COLORS.Others;
  const icon = CATEGORY_ICON_MAP[transaction.category] || CATEGORY_ICON_MAP.Others;

  return (
    <View style={styles.card}>
      <View style={styles.leftSection}>
        <View style={[styles.categoryIcon, { backgroundColor: color }]}>
          {icon}
        </View>
        <View style={styles.infoSection}>
          <Text style={styles.receiver} numberOfLines={1}>
            {transaction.receiver}
          </Text>
          <Text style={styles.meta}>
            {transaction.category} · {transaction.source} · {getRelativeDate(transaction.date)}
          </Text>
        </View>
      </View>
      <View style={styles.amountSection}>
        <Text style={styles.amount}>-{formatCurrency(transaction.amount)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg - 2,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.md,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  infoSection: {
    flex: 1,
  },
  receiver: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
  },
  meta: {
    fontSize: FontSize.xs,
    color: Colors.foregroundMuted,
    marginTop: 2,
  },
  amountSection: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
});
