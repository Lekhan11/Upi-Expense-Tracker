from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class TransactionCreate(BaseModel):
    amount: float = Field(..., gt=0)
    receiver: str = Field(..., min_length=1, max_length=100)
    category: Optional[str] = Field(default="Others")
    date: datetime
    source: str = Field(..., pattern="^(SMS|Notification)$")
    raw_text: str
    bank_app: str = Field(..., min_length=1)


class TransactionResponse(BaseModel):
    id: str
    amount: float
    receiver: str
    category: str
    date: datetime
    source: str
    raw_text: str
    bank_app: str
    synced_at: Optional[datetime] = None


class TransactionListResponse(BaseModel):
    transactions: List[TransactionResponse]
    total: int


class SummaryResponse(BaseModel):
    monthly_total: float
    daily_average: float
    category_breakdown: dict[str, float]
    total_transactions: int
    insights: List[str]


class SyncBatchItem(BaseModel):
    id: str
    amount: float
    receiver: str
    category: str
    date: datetime
    source: str
    raw_text: str
    bank_app: str


class SyncBatchRequest(BaseModel):
    transactions: List[SyncBatchItem]


class SyncBatchResponse(BaseModel):
    synced_count: int
    failed_count: int
    results: List[dict]