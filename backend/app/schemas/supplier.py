from pydantic import BaseModel
from typing import Optional


class Supplier(BaseModel):
    id: str
    name: str
    country: Optional[str] = None
    city: Optional[str] = None
    category: Optional[str] = None
    rating: Optional[float] = 0
    total_orders: Optional[int] = 0
    compliance_score: Optional[float] = 0
    status: Optional[str] = "Approved"
    ai_score: Optional[float] = 0
    trend: Optional[str] = "stable"
    created_at: Optional[str] = None

    class Config:
        from_attributes = True
