import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { Transaction, Category } from '../types';
import { CATEGORY_COLORS } from '../utils/categorizer';
import { formatCurrency } from '../utils/formatters';

interface Props {
  transactions: Transaction[];
  chartType: 'bar' | 'pie';
}

const screenWidth = Dimensions.get('window').width;

export function SummaryChart({ transactions, chartType }: Props) {
  if (chartType === 'bar') {
    return <DailyBarChart transactions={transactions} />;
  }
  return <CategoryPieChart transactions={transactions} />;
}

function DailyBarChart({ transactions }: { transactions: Transaction[] }) {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const dailyTotals = last7Days.map((day) => {
    return transactions
      .filter((t) => t.date.startsWith(day))
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const labels = last7Days.map((day) => {
    const d = new Date(day);
    return d.toLocaleDateString('en-IN', { weekday: 'short' });
  });

  const maxAmount = Math.max(...dailyTotals, 1);

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Last 7 Days</Text>
      <BarChart
        data={{
          labels,
          datasets: [
            {
              data: dailyTotals,
              colors: [
                (opacity = 1) => `rgba(162, 155, 254, ${opacity})`,
              ],
            },
          ],
        }}
        width={screenWidth - 64}
        height={180}
        chartConfig={{
          backgroundColor: '#FFF',
          backgroundGradientFrom: '#FFF',
          backgroundGradientTo: '#FFF',
          decimalPlaces: 0,
          color: () => '#6C5CE7',
          labelColor: () => '#B2BEC3',
          barPercentage: 0.6,
          propsForLabels: { fontSize: 11 },
        }}
        style={styles.chart}
        showValuesOnTopOfBars
      />
    </View>
  );
}

function CategoryPieChart({ transactions }: { transactions: Transaction[] }) {
  const categoryTotals: Record<string, number> = {};
  transactions.forEach((t) => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const categories = Object.keys(categoryTotals);
  if (categories.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>By Category</Text>
        <Text style={styles.emptyText}>No data yet</Text>
      </View>
    );
  }

  const data = categories.map((cat) => categoryTotals[cat]);
  const colors = categories.map((cat) => CATEGORY_COLORS[cat as Category] || '#C9CBCF');

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>By Category</Text>
      <PieChart
        data={{
          labels: categories,
          datasets: [{ data, colors }],
        }}
        width={screenWidth - 64}
        height={180}
        chartConfig={{
          color: () => '#2D3436',
          labelColor: () => '#2D3436',
        }}
        accessor="data"
        backgroundColor="#FFF"
        style={styles.chart}
      />
      <View style={styles.legendRow}>
        {categories.map((cat, i) => (
          <View key={cat} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors[i] }]} />
            <Text style={styles.legendLabel}>
              {cat} {formatCurrency(data[i])}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#B2BEC3',
    textAlign: 'center',
    paddingVertical: 20,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendLabel: {
    fontSize: 11,
    color: '#636E72',
  },
});