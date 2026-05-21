import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTransactionStore } from '../store/useTransactionStore';
import { TransactionCard } from '../components/TransactionCard';
import { SummaryChart } from '../components/SummaryChart';
import { InsightCard } from '../components/InsightCard';
import { FilterBar } from '../components/FilterBar';
import { formatCurrency } from '../utils/formatters';
import { generateInsights } from '../utils/insightsHelper';
import { syncManager } from '../services/syncManager';

export default function HomeScreen() {
  const {
    transactions,
    isLoading,
    isSyncing,
    loadTransactions,
    syncToServer,
    activeTab,
    setActiveTab,
  } = useTransactionStore();

  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    syncManager.getUnsyncedCount(transactions).then(setUnsyncedCount);
  }, [transactions]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  }, []);

  const handleSync = async () => {
    try {
      const result = await syncToServer();
      if (result && result.synced_count > 0) {
        Alert.alert('Sync Complete', `${result.synced_count} transactions synced to server.`);
      } else {
        Alert.alert('Up to Date', 'All transactions are already synced.');
      }
    } catch {
      Alert.alert('Sync Failed', 'Could not connect to server. Check your connection and try again.');
    }
  };

  // Filter by active tab
  const filtered = activeTab === 'All'
    ? transactions
    : transactions.filter((t) => t.category === activeTab);

  // This month's transactions
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthlyTxns = transactions.filter((t) => t.date >= monthStart);
  const monthlyTotal = monthlyTxns.reduce((sum, t) => sum + t.amount, 0);

  const insights = generateInsights(transactions);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Sync button */}
        <View style={styles.headerRow}>
          <Text style={styles.greeting}>UPI Tracker</Text>
          <TouchableOpacity
            style={[styles.syncButton, isSyncing && styles.syncButtonActive]}
            onPress={handleSync}
            disabled={isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.syncButtonText}>
                Sync{unsyncedCount > 0 ? ` (${unsyncedCount})` : ''}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Monthly total card */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>This Month</Text>
          <Text style={styles.totalAmount}>{formatCurrency(monthlyTotal)}</Text>
          <Text style={styles.totalSubtext}>{monthlyTxns.length} transactions</Text>
        </View>

        {/* Chart toggle + chart */}
        <View style={styles.chartToggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, chartType === 'bar' && styles.toggleBtnActive]}
            onPress={() => setChartType('bar')}
          >
            <Text style={[styles.toggleText, chartType === 'bar' && styles.toggleTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, chartType === 'pie' && styles.toggleBtnActive]}
            onPress={() => setChartType('pie')}
          >
            <Text style={[styles.toggleText, chartType === 'pie' && styles.toggleTextActive]}>
              Category
            </Text>
          </TouchableOpacity>
        </View>
        <SummaryChart transactions={monthlyTxns} chartType={chartType} />

        {/* Insights */}
        <InsightCard insights={insights} />

        {/* Category filter */}
        <FilterBar activeCategory={activeTab} onCategoryChange={setActiveTab} />

        {/* Recent transactions */}
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {isLoading ? (
          <ActivityIndicator size="large" color="#6C5CE7" style={styles.loader} />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>
              UPI payments will appear here automatically
            </Text>
          </View>
        ) : (
          filtered.slice(0, 10).map((item) => (
            <TransactionCard key={item.id} transaction={item} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3436',
  },
  syncButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  syncButtonActive: {
    backgroundColor: '#A29BFE',
  },
  syncButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  totalCard: {
    backgroundColor: '#6C5CE7',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFF',
  },
  totalSubtext: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  chartToggleRow: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
  },
  toggleBtnActive: {
    backgroundColor: '#6C5CE7',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#636E72',
  },
  toggleTextActive: {
    color: '#FFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
  },
  loader: {
    paddingVertical: 40,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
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