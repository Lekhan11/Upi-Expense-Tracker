import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  RefreshCw,
  TrendingUp,
  Wallet,
  Lightbulb,
  Calendar,
  ArrowUpRight,
  Inbox,
} from 'lucide-react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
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

  const filtered = activeTab === 'All'
    ? transactions
    : transactions.filter((t) => t.category === activeTab);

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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>UPI Tracker</Text>
            <Text style={styles.greetingSub}>Track your expenses</Text>
          </View>
          <TouchableOpacity
            style={[styles.syncButton, isSyncing && styles.syncButtonActive]}
            onPress={handleSync}
            disabled={isSyncing}
            activeOpacity={0.8}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color={Colors.surface} />
            ) : (
              <>
                <RefreshCw size={15} color={Colors.surface} />
                <Text style={styles.syncButtonText}>
                  Sync{unsyncedCount > 0 ? ` (${unsyncedCount})` : ''}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Monthly total card */}
        <View style={styles.totalCard}>
          <View style={styles.totalCardHeader}>
            <View style={styles.totalCardIconWrap}>
              <Wallet size={20} color={Colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.totalLabel}>This Month</Text>
            <Calendar size={16} color="rgba(255,255,255,0.5)" />
          </View>
          <Text style={styles.totalAmount}>{formatCurrency(monthlyTotal)}</Text>
          <View style={styles.totalCardFooter}>
            <View style={styles.totalMeta}>
              <TrendingUp size={14} color="rgba(255,255,255,0.6)" />
              <Text style={styles.totalSubtext}>{monthlyTxns.length} transactions</Text>
            </View>
          </View>
        </View>

        {/* Chart toggle + chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartToggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, chartType === 'bar' && styles.toggleBtnActive]}
              onPress={() => setChartType('bar')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, chartType === 'bar' && styles.toggleTextActive]}>
                Weekly
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, chartType === 'pie' && styles.toggleBtnActive]}
              onPress={() => setChartType('pie')}
              activeOpacity={0.7}
            >
              <Text style={[styles.toggleText, chartType === 'pie' && styles.toggleTextActive]}>
                Category
              </Text>
            </TouchableOpacity>
          </View>
          <SummaryChart transactions={monthlyTxns} chartType={chartType} />
        </View>

        {/* Insights */}
        <InsightCard insights={insights} />

        {/* Category filter */}
        <FilterBar activeCategory={activeTab} onCategoryChange={setActiveTab} />

        {/* Recent transactions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {filtered.length > 10 && (
            <ArrowUpRight size={16} color={Colors.foregroundMuted} />
          )}
        </View>
        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Inbox size={32} color={Colors.foregroundMuted} />
            </View>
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
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  greetingSub: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    marginTop: 2,
  },
  syncButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  syncButtonActive: {
    backgroundColor: Colors.primaryDark,
  },
  syncButtonText: {
    color: Colors.surface,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  totalCard: {
    backgroundColor: Colors.foreground,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  totalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  totalCardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.6)',
    flex: 1,
  },
  totalAmount: {
    fontSize: FontSize.hero,
    fontWeight: FontWeight.bold,
    color: Colors.surface,
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  totalCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  totalSubtext: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.6)',
  },
  chartSection: {
    marginBottom: Spacing.lg,
  },
  chartToggleRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  toggleBtn: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary,
  },
  toggleText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.foregroundSecondary,
  },
  toggleTextActive: {
    color: Colors.surface,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
  },
  loader: {
    paddingVertical: 40,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.foregroundSecondary,
    fontWeight: FontWeight.medium,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    marginTop: Spacing.xs,
  },
});
