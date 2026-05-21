import { Transaction } from '../types';

export function generateInsights(transactions: Transaction[]): string[] {
  if (transactions.length === 0) {
    return ['No transactions to analyze yet'];
  }

  const insights: string[] = [];
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 86400000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 86400000);

  // Weekly analysis
  const weeklyTxns = transactions.filter((t) => new Date(t.date) >= oneWeekAgo);
  if (weeklyTxns.length > 0) {
    const categoryTotals: Record<string, number> = {};
    weeklyTxns.forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const thresholds: Record<string, number> = {
      Food: 2000, Travel: 1500, Shopping: 3000, Entertainment: 500,
    };
    for (const [cat, total] of Object.entries(categoryTotals)) {
      if (thresholds[cat] && total > thresholds[cat]) {
        insights.push(`High ${cat} spending this week: ₹${total.toFixed(0)}`);
      }
    }

    if (Object.keys(categoryTotals).length > 0) {
      const top = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
      insights.push(`Top category this week: ${top[0]} (₹${top[1].toFixed(0)})`);
    }
  }

  // Monthly total
  const monthlyTxns = transactions.filter((t) => new Date(t.date) >= oneMonthAgo);
  const monthlyTotal = monthlyTxns.reduce((sum, t) => sum + t.amount, 0);
  const dailyAvg = monthlyTotal / 30;

  insights.push(`Monthly spending: ₹${monthlyTotal.toFixed(0)} (avg ₹${dailyAvg.toFixed(0)}/day)`);

  if (weeklyTxns.length > 20) {
    insights.push(`High frequency: ${weeklyTxns.length} transactions this week`);
  }

  return insights.slice(0, 5);
}