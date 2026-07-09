from pydantic import BaseModel
from typing import Optional


class SalesOrder(BaseModel):
    id: str
    buyer_id: Optional[str] = None
    buyer_name: Optional[str] = None
    product: Optional[str] = None
    quantity: Optional[int] = 0
    total_value: Optional[float] = 0
    status: Optional[str] = "Pending"
    ship_date: Optional[str] = None
    order_date: Optional[str] = None
    delay_risk: Optional[float] = 0
    on_time: Optional[bool] = True
    supplier_id: Optional[str] = None
    supplier_name: Optional[str] = None

    class Config:
        from_attributes = True
