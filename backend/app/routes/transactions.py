from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status
from beanie import PydanticObjectId

from app.models.transaction import TransactionDocument
from app.schemas.transaction import (
    TransactionCreate,
    TransactionResponse,
    TransactionListResponse,
)
from app.services.categorizer import categorize_transaction


router = APIRouter()


@router.post("/", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(data: TransactionCreate):
    # Auto-categorize if category is Others or missing
    if not data.category or data.category == "Others":
        category = categorize_transaction(data.raw_text, data.receiver)
    else:
        category = data.category

    txn = TransactionDocument(
        amount=data.amount,
        receiver=data.receiver,
        category=category,
        date=data.date,
        source=data.source,
        raw_text=data.raw_text,
        bank_app=data.bank_app,
        synced_at=datetime.utcnow(),
    )
    await txn.insert()

    return TransactionResponse(
        id=str(txn.id),
        amount=txn.amount,
        receiver=txn.receiver,
        category=txn.category,
        date=txn.date,
        source=txn.source,
        raw_text=txn.raw_text,
        bank_app=txn.bank_app,
        synced_at=txn.synced_at,
    )


@router.get("/", response_model=TransactionListResponse)
async def list_transactions(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    category: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
    skip: int = Query(0, ge=0),
):
    query = {}

    if start_date:
        query["date"] = {"$gte": start_date}
    if end_date:
        if "date" in query:
            query["date"]["$lte"] = end_date
        else:
            query["date"] = {"$lte": end_date}
    if category:
        query["category"] = category
    if source:
        query["source"] = source

    txns = await TransactionDocument.find(query).sort("-date").skip(skip).limit(limit).to_list()
    total = await TransactionDocument.find(query).count()

    return TransactionListResponse(
        transactions=[
            TransactionResponse(
                id=str(t.id),
                amount=t.amount,
                receiver=t.receiver,
                category=t.category,
                date=t.date,
                source=t.source,
                raw_text=t.raw_text,
                bank_app=t.bank_app,
                synced_at=t.synced_at,
            )
            for t in txns
        ],
        total=total,
    )


@router.get("/{txn_id}", response_model=TransactionResponse)
async def get_transaction(txn_id: str):
    txn = await TransactionDocument.get(PydanticObjectId(txn_id))
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    return TransactionResponse(
        id=str(txn.id),
        amount=txn.amount,
        receiver=txn.receiver,
        category=txn.category,
        date=txn.date,
        source=txn.source,
        raw_text=txn.raw_text,
        bank_app=txn.bank_app,
        synced_at=txn.synced_at,
    )


@router.delete("/{txn_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transaction(txn_id: str):
    txn = await TransactionDocument.get(PydanticObjectId(txn_id))
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    await txn.delete()