import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTransactionStore } from '../store/useTransactionStore';
import { TransactionCard } from '../components/TransactionCard';
import { FilterBar } from '../components/FilterBar';
import { formatCurrency } from '../utils/formatters';
import { Category, Transaction } from '../types';

export default function TransactionsScreen() {
  const { transactions, isLoading, loadTransactions, deleteTransaction, activeTab, setActiveTab } =
    useTransactionStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, []);

  const filtered: Transaction[] =
    activeTab === 'All'
      ? transactions
      : transactions.filter((t) => t.category === activeTab);

  const total = filtered.reduce((sum, t) => sum + t.amount, 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        {/* Summary strip */}
        <View style={styles.summaryStrip}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{formatCurrency(total)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Count</Text>
            <Text style={styles.summaryValue}>{filtered.length}</Text>
          </View>
        </View>

        {/* Filter */}
        <FilterBar activeCategory={activeTab} onCategoryChange={setActiveTab} />

        {/* List */}
        {isLoading ? (
          <ActivityIndicator size="large" color="#6C5CE7" style={styles.loader} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onLongPress={() =>
                  deleteTransaction(item.id)
                }
                activeOpacity={0.7}
              >
                <TransactionCard transaction={item} />
              </TouchableOpacity>
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={async () => {
                  setRefreshing(true);
                  await loadTransactions();
                  setRefreshing(false);
                }}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No transactions found</Text>
                <Text style={styles.emptySubtext}>
                  Long-press a transaction to delete it
                </Text>
              </View>
            }
            ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#B2BEC3',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3436',
  },
  loader: {
    paddingVertical: 40,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#B2BEC3',
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#DFE6E9',
    marginTop: 4,
  },
});