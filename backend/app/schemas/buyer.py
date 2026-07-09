from pydantic import BaseModel
from typing import Optional


class Buyer(BaseModel):
    id: str
    name: str
    country: Optional[str] = None
    city: Optional[str] = None
    segment: Optional[str] = None
    status: Optional[str] = "Active"
    total_orders: Optional[int] = 0
    ytd_orders: Optional[int] = 0
    revenue: Optional[float] = 0
    yoy_growth: Optional[float] = 0
    ai_potential: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True
