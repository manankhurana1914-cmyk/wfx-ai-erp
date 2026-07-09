from pydantic import BaseModel
from typing import Optional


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

    class Config:
        from_attributes = True
