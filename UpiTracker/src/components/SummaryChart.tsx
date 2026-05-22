import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { Transaction, Category } from '../types';
import { CATEGORY_COLORS } from '../utils/categorizer';
import { formatCurrency } from '../utils/formatters';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';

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
                (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
              ],
            },
          ],
        }}
        width={screenWidth - 64}
        height={180}
        yAxisLabel=""
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: Colors.surface,
          backgroundGradientFrom: Colors.surface,
          backgroundGradientTo: Colors.surface,
          decimalPlaces: 0,
          color: () => Colors.primary,
          labelColor: () => Colors.foregroundMuted,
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
  const colors = categories.map((cat) => CATEGORY_COLORS[cat as Category] || '#94A3B8');

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>By Category</Text>
      <PieChart
        data={categories.map((cat, i) => ({
          name: cat,
          population: data[i],
          color: colors[i],
          legendFontColor: Colors.foregroundSecondary,
          legendFontSize: FontSize.xs,
        }))}
        width={screenWidth - 64}
        height={180}
        chartConfig={{
          color: () => Colors.foreground,
          labelColor: () => Colors.foreground,
        }}
        accessor="population"
        paddingLeft="15"
        backgroundColor={Colors.surface}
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
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
  },
  chart: {
    borderRadius: Radius.sm,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    textAlign: 'center',
    paddingVertical: 20,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  legendLabel: {
    fontSize: FontSize.xs,
    color: Colors.foregroundSecondary,
  },
});
