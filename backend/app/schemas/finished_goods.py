from pydantic import BaseModel
from typing import Optional


class FinishedGoods(BaseModel):
    id: str
    name: str
    sku: Optional[str] = None
    warehouse: Optional[str] = None
    total_quantity: Optional[int] = 0
    reserved_quantity: Optional[int] = 0
    available_quantity: Optional[int] = 0
    status: Optional[str] = "In Stock"
    demand_forecast_30d: Optional[int] = 0
    days_of_stock_left: Optional[int] = 0

    class Config:
        from_attributes = True
