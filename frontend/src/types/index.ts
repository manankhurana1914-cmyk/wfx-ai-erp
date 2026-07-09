// ── Shared ──────────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ApiError {
  detail: string
  status_code: number
}

export interface ListParams {
  page?: number
  page_size?: number
  search?: string
  ordering?: string
}

// ── Buyer ────────────────────────────────────────────────────────────────────
export interface Buyer {
  buyer_id?: string
  company_name?: string
  country?: string
  buyer_category?: string
  id?: string
  name?: string
  city?: string
  segment?: 'Fast Fashion' | 'Mid-Market' | 'Value' | 'Luxury'
  status?: 'Active' | 'Inactive'
  total_orders?: number
  ytd_orders?: number
  revenue?: number
  yoy_growth?: number
  ai_potential?: 'High' | 'Medium' | 'Low'
  created_at?: string
}

export interface BuyerListParams extends ListParams {
  status?: string
  segment?: string
}

// ── Supplier ─────────────────────────────────────────────────────────────────
export interface Supplier {
  supplier_id?: string
  company_name?: string
  country?: string
  contact?: string
  lead_time_days?: number
  rating?: number
  id?: string
  name?: string
  city?: string
  category?: 'Woven' | 'Knit' | 'Denim' | 'Outerwear' | 'Accessories'
  total_orders?: number
  compliance_score?: number
  status?: 'Approved' | 'Under Review' | 'Suspended'
  ai_score?: number
  trend?: 'up' | 'down' | 'stable'
  created_at?: string
}

export interface SupplierListParams extends ListParams {
  status?: string
  category?: string
}

// ── SalesOrder ───────────────────────────────────────────────────────────────
export interface SalesOrder {
  id?: string
  order_id?: string
  order_number?: string
  buyer_id?: string
  buyer_name?: string
  buyer?: string
  supplier_id?: string
  supplier_name?: string
  supplier?: string
  product?: string
  quantity?: number
  total_quantity?: number
  total_value?: number
  order_value?: number
  order_amount?: number
  value?: number
  total_amount?: number
  amount?: number
  status?: 'Pending' | 'Confirmed' | 'In Production' | 'Shipped' | 'Delivered' | 'Cancelled' | string
  ship_date?: string
  shipment_date?: string
  delivery_date?: string
  order_date?: string
  date?: string
  created_at?: string
  delay_risk?: number
  on_time?: boolean
}

export interface SalesOrderListParams extends ListParams {
  status?: string
  buyer_id?: string
}

// ── SalesInvoice ─────────────────────────────────────────────────────────────
export interface SalesInvoice {
  id?: string
  invoice_id?: string
  invoice_number?: string
  order_id?: string
  order_number?: string
  buyer_id?: string
  buyer_name?: string
  buyer?: string
  amount?: number
  total_amount?: number
  invoice_amount?: number
  due_date?: string
  payment_due_date?: string
  invoice_due_date?: string
  issued_date?: string
  invoice_date?: string
  created_at?: string
  date?: string
  status?: 'Draft' | 'Pending' | 'Approved' | 'Paid' | 'Overdue' | string
  payment_probability?: number
}

export interface InvoiceListParams extends ListParams {
  status?: string
  buyer_id?: string
}

// ── FinishedGoods ────────────────────────────────────────────────────────────
export interface FinishedGoods {
  style_number?: string
  style_name?: string
  category?: string
  fabric?: string
  season?: string
  supplier?: string
  cost?: number
  selling_price?: number
  id?: string
  name?: string
  sku?: string
  warehouse?: string
  total_quantity?: number
  reserved_quantity?: number
  available_quantity?: number
  status?: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reserved'
  demand_forecast_30d?: number
  days_of_stock_left?: number
}

export interface FinishedGoodsListParams extends ListParams {
  status?: string
  warehouse?: string
}

// ── TechPack ─────────────────────────────────────────────────────────────────
export interface TechPack {
  id: string
  product_id: string
  product_name: string
  version: string
  category: string
  fabric: string
  gsm: number
  color: string
  moq: number
  unit_price: number
  status: 'Active' | 'Inactive' | 'Draft'
  ai_demand: 'High' | 'Medium' | 'Low'
  trend_score: number
  created_at: string
  updated_at: string
}

export interface TechPackListParams extends ListParams {
  category?: string
  status?: string
}

// ── FinishedGoodsProduct ──────────────────────────────────────────────────────
export interface FinishedGoodsProduct {
  style_number: string
  style_name: string
  category: string
  fabric: string
  gsm?: number
  color: string
  print?: string
  season: string
  brand: string
  supplier: string
  cost: number
  selling_price: number
  image_url?: string
  trend_score?: number
  ai_demand?: 'High' | 'Medium' | 'Low'
}

export interface FinishedGoodsProductListParams extends ListParams {
  category?: string
}

export interface ImageSearchResult extends FinishedGoodsProduct {
  similarity: number
  match_reason: string
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardKpis {
  total_revenue: number
  revenue_change_pct: number
  active_orders: number
  orders_change: number
  active_suppliers: number
  suppliers_change: number
  finished_goods_units: number
  goods_change: number
}

export interface RevenueDataPoint {
  month: string
  revenue: number | null
  forecast: number
}

export interface BuyerMixItem {
  name: string
  value: number
  color: string
}

export interface OperationalMetric {
  label: string
  value: number
  unit: string
  color: string
  confidence: number
}

export interface DashboardSummary {
  total_buyers: number
  total_suppliers: number
  total_orders: number
  total_invoices: number
  total_products: number
}

export interface DashboardData {
  kpis: DashboardKpis
  summary: DashboardSummary
  revenue_chart: RevenueDataPoint[]
  buyer_mix: BuyerMixItem[]
  operational_metrics: OperationalMetric[]
  recent_orders: SalesOrder[]
}

// ── AI Query ─────────────────────────────────────────────────────────────────
export interface QueryRequest {
  question: string
}

export interface QueryResult {
  question: string
  sql: string
  confidence: number
  exec_time_ms: number
  columns: string[]
  rows: string[][]
  chart: QueryChart | null
  explanation: string
}

export interface QueryChart {
  type: 'bar' | 'line' | 'pie'
  data: { name: string; value: number }[]
}

// ── AI Insights ───────────────────────────────────────────────────────────────
export interface AiInsight {
  intent: 'opportunity' | 'warning' | 'insight' | 'action'
  text: string
  confidence: number
  action?: string
}
