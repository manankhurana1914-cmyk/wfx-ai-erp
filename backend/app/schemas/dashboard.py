from pydantic import BaseModel
from typing import Optional, List, Any


class QueryRequest(BaseModel):
    question: str


class QueryChart(BaseModel):
    type: str  # bar | line | pie
    data: List[dict]


class QueryResult(BaseModel):
    question: str
    sql: str
    confidence: float
    exec_time_ms: int
    columns: List[str]
    rows: List[List[Any]]
    chart: Optional[QueryChart] = None
    explanation: str


class DashboardKpis(BaseModel):
    total_revenue: float
    revenue_change_pct: float
    active_orders: int
    orders_change: int
    active_suppliers: int
    suppliers_change: int
    finished_goods_units: int
    goods_change: int


class RevenueDataPoint(BaseModel):
    month: str
    revenue: Optional[float] = None
    forecast: float


class BuyerMixItem(BaseModel):
    name: str
    value: float
    color: str


class OperationalMetric(BaseModel):
    label: str
    value: float
    unit: str
    color: str
    confidence: float


class DashboardData(BaseModel):
    kpis: DashboardKpis
    revenue_chart: List[RevenueDataPoint]
    buyer_mix: List[BuyerMixItem]
    operational_metrics: List[OperationalMetric]
    recent_orders: List[dict]


class AiInsight(BaseModel):
    intent: str
    text: str
    confidence: float
    action: Optional[str] = None
