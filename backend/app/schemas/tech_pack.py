from pydantic import BaseModel
from typing import Optional


class TechPack(BaseModel):
    id: str
    product_id: Optional[str] = None
    product_name: Optional[str] = None
    version: Optional[str] = "1.0"
    category: Optional[str] = None
    fabric: Optional[str] = None
    gsm: Optional[int] = 0
    color: Optional[str] = None
    moq: Optional[int] = 0
    unit_price: Optional[float] = 0
    status: Optional[str] = "Active"
    ai_demand: Optional[str] = None
    trend_score: Optional[float] = 0
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

    class Config:
        from_attributes = True
