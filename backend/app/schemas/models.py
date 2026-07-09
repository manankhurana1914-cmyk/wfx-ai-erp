from typing import Optional
from pydantic import BaseModel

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

class SalesInvoice(BaseModel):
    id: str
    order_id: Optional[str] = None
    buyer_id: Optional[str] = None
    buyer_name: Optional[str] = None
    amount: Optional[float] = 0
    due_date: Optional[str] = None
    issued_date: Optional[str] = None
    status: Optional[str] = "Draft"
    payment_probability: Optional[float] = 0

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
