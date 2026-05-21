from datetime import datetime
from typing import Optional
from beanie import Document
from pydantic import Field


class TransactionDocument(Document):
    amount: float
    receiver: str
    category: str
    date: datetime
    source: str
    raw_text: str
    bank_app: str
    synced_at: Optional[datetime] = None

    class Settings:
        name = "transactions"
        indexes = ["date", "category"]

    class Config:
        json_schema_extra = {
            "example": {
                "amount": 150.00,
                "receiver": "Swiggy",
                "category": "Food",
                "date": "2026-05-16T10:30:00",
                "source": "SMS",
                "raw_text": "Rs.150 debited from your account for Swiggy order",
                "bank_app": "HDFC",
            }
        }