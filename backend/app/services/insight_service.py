from datetime import datetime, timedelta
from collections import defaultdict
from typing import List


def generate_insights(transactions: List[dict]) -> List[str]:
    if not transactions:
        return ["No transactions to analyze yet"]

    insights = []

    # Weekly analysis
    one_week_ago = datetime.utcnow() - timedelta(days=7)
    weekly_txns = [
        t for t in transactions
        if datetime.fromisoformat(t["date"].replace("Z", "+00:00")) >= one_week_ago
    ]

    if weekly_txns:
        # Category breakdown
        category_totals = defaultdict(float)
        for t in weekly_txns:
            category_totals[t["category"]] += t["amount"]

        # High spending alerts
        for category, total in category_totals.items():
            threshold = {"Food": 2000, "Travel": 1500, "Shopping": 3000, "Entertainment": 500}
            if category in threshold and total > threshold[category]:
                insights.append(f"High {category} spending this week: Rs.{total:.0f}")

        # Top spending category
        if category_totals:
            top_category = max(category_totals, key=category_totals.get)
            insights.append(f"Top spending category: {top_category} (Rs.{category_totals[top_category]:.0f})")

    # Monthly total
    one_month_ago = datetime.utcnow() - timedelta(days=30)
    monthly_txns = [
        t for t in transactions
        if datetime.fromisoformat(t["date"].replace("Z", "+00:00")) >= one_month_ago
    ]
    monthly_total = sum(t["amount"] for t in monthly_txns)
    daily_avg = monthly_total / 30 if monthly_txns else 0

    insights.append(f"Monthly spending: Rs.{monthly_total:.0f} (avg Rs.{daily_avg:.0f}/day)")

    # Transaction frequency
    if len(weekly_txns) > 20:
        insights.append(f"High transaction frequency: {len(weekly_txns)} transactions this week")

    return insights[:5]  # Return max 5 insights