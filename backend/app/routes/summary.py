from datetime import datetime, timedelta
from collections import defaultdict
from fastapi import APIRouter, Query
from typing import Optional

from app.models.transaction import TransactionDocument
from app.schemas.transaction import SummaryResponse
from app.services.insight_service import generate_insights


router = APIRouter()


@router.get("/", response_model=SummaryResponse)
async def get_summary(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2020),
):
    # Default to current month
    now = datetime.utcnow()
    target_month = month or now.month
    target_year = year or now.year

    # Calculate date range for the month
    start_date = datetime(target_year, target_month, 1)
    if target_month == 12:
        end_date = datetime(target_year + 1, 1, 1)
    else:
        end_date = datetime(target_year, target_month + 1, 1)

    # Fetch transactions for the month
    txns = await TransactionDocument.find(
        {"date": {"$gte": start_date, "$lt": end_date}}
    ).to_list()

    # Calculate metrics
    monthly_total = sum(t.amount for t in txns)
    days_in_month = (end_date - start_date).days
    daily_average = monthly_total / days_in_month if txns else 0

    # Category breakdown
    category_breakdown = defaultdict(float)
    for t in txns:
        category_breakdown[t.category] += t.amount

    # Generate insights from raw transaction data
    txn_data = [
        {
            "amount": t.amount,
            "category": t.category,
            "date": t.date.isoformat(),
            "receiver": t.receiver,
        }
        for t in txns
    ]
    insights = generate_insights(txn_data)

    return SummaryResponse(
        monthly_total=monthly_total,
        daily_average=daily_average,
        category_breakdown=dict(category_breakdown),
        total_transactions=len(txns),
        insights=insights,
    )


@router.post("/sync/batch")
async def sync_batch(transactions: list[dict]):
    from app.models.transaction import TransactionDocument
    from app.services.categorizer import categorize_transaction

    results = []
    synced_count = 0
    failed_count = 0

    for item in transactions:
        try:
            # Parse date
            date_str = item.get("date")
            if isinstance(date_str, str):
                date = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
            else:
                date = date_str or datetime.utcnow()

            # Categorize
            category = categorize_transaction(
                item.get("raw_text", ""),
                item.get("receiver", "")
            )

            txn = TransactionDocument(
                amount=float(item.get("amount", 0)),
                receiver=item.get("receiver", "Unknown"),
                category=category,
                date=date,
                source=item.get("source", "SMS"),
                raw_text=item.get("raw_text", ""),
                bank_app=item.get("bank_app", "Unknown"),
                synced_at=datetime.utcnow(),
            )
            await txn.insert()

            results.append({
                "local_id": item.get("id"),
                "server_id": str(txn.id),
                "status": "synced",
            })
            synced_count += 1
        except Exception as e:
            results.append({
                "local_id": item.get("id"),
                "status": "failed",
                "error": str(e),
            })
            failed_count += 1

    return {
        "synced_count": synced_count,
        "failed_count": failed_count,
        "results": results,
    }