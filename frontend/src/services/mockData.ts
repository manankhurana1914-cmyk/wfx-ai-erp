import type {
  Buyer, Supplier, SalesOrder, SalesInvoice, FinishedGoods, TechPack,
  DashboardData, AiInsight, PaginatedResponse,
} from '../types'

// ── Buyers ────────────────────────────────────────────────────────────────────
export const MOCK_BUYERS: Buyer[] = [
  { id: 'BUY-001', name: 'Zara International', country: 'Spain', city: 'Madrid', segment: 'Fast Fashion', status: 'Active', total_orders: 48, ytd_orders: 12, revenue: 2840000, yoy_growth: 18.4, ai_potential: 'High', created_at: '2022-01-01' },
  { id: 'BUY-002', name: 'H&M Group', country: 'Sweden', city: 'Stockholm', segment: 'Fast Fashion', status: 'Active', total_orders: 124, ytd_orders: 28, revenue: 5200000, yoy_growth: 7.2, ai_potential: 'High', created_at: '2021-06-15' },
  { id: 'BUY-003', name: 'Marks & Spencer', country: 'UK', city: 'London', segment: 'Mid-Market', status: 'Active', total_orders: 67, ytd_orders: 15, revenue: 1980000, yoy_growth: -2.1, ai_potential: 'Medium', created_at: '2021-03-10' },
  { id: 'BUY-004', name: 'Gap Inc.', country: 'USA', city: 'San Francisco', segment: 'Mid-Market', status: 'Active', total_orders: 89, ytd_orders: 19, revenue: 3400000, yoy_growth: 4.8, ai_potential: 'Medium', created_at: '2020-11-20' },
  { id: 'BUY-005', name: 'Next PLC', country: 'UK', city: 'Leicester', segment: 'Mid-Market', status: 'Active', total_orders: 43, ytd_orders: 8, revenue: 1240000, yoy_growth: 1.2, ai_potential: 'Low', created_at: '2021-08-05' },
  { id: 'BUY-006', name: 'Primark', country: 'Ireland', city: 'Dublin', segment: 'Value', status: 'Active', total_orders: 201, ytd_orders: 34, revenue: 4100000, yoy_growth: 22.7, ai_potential: 'High', created_at: '2020-05-12' },
  { id: 'BUY-007', name: 'Mango', country: 'Spain', city: 'Barcelona', segment: 'Fast Fashion', status: 'Inactive', total_orders: 31, ytd_orders: 6, revenue: 890000, yoy_growth: -8.3, ai_potential: 'Low', created_at: '2022-02-28' },
]

export const MOCK_BUYER_INSIGHTS: AiInsight[] = [
  { intent: 'opportunity', text: 'Primark shows 22.7% YoY growth — highest in portfolio. AI projects $5.8M revenue potential if capacity is expanded by Q3.', confidence: 88, action: 'Model capacity' },
  { intent: 'warning', text: 'Marks & Spencer revenue declined 2.1% YoY. AI detects reduced order frequency — recommend account review.', confidence: 79, action: 'Schedule review' },
  { intent: 'insight', text: 'Fast Fashion segment accounts for 62% of total revenue. Diversification into Mid-Market could reduce concentration risk.', confidence: 84 },
  { intent: 'action', text: 'Mango has been inactive for 34 days. AI recommends re-engagement outreach based on seasonal buying patterns.', confidence: 76, action: 'Draft outreach' },
]

// ── Suppliers ─────────────────────────────────────────────────────────────────
export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'SUP-001', name: 'Texport Industries', country: 'Bangladesh', city: 'Dhaka', category: 'Woven', rating: 4.8, total_orders: 124, compliance_score: 98, status: 'Approved', ai_score: 94, trend: 'up', created_at: '2020-01-10' },
  { id: 'SUP-002', name: 'Pacific Garments', country: 'Vietnam', city: 'Ho Chi Minh', category: 'Knit', rating: 4.5, total_orders: 87, compliance_score: 94, status: 'Approved', ai_score: 88, trend: 'stable', created_at: '2020-03-22' },
  { id: 'SUP-003', name: 'Denim World Co.', country: 'Bangladesh', city: 'Chittagong', category: 'Denim', rating: 4.2, total_orders: 56, compliance_score: 88, status: 'Under Review', ai_score: 71, trend: 'down', created_at: '2021-07-14' },
  { id: 'SUP-004', name: 'Himalaya Textiles', country: 'India', city: 'Tirupur', category: 'Knit', rating: 4.6, total_orders: 203, compliance_score: 96, status: 'Approved', ai_score: 91, trend: 'up', created_at: '2019-11-30' },
  { id: 'SUP-005', name: 'Sunrise Apparel', country: 'Cambodia', city: 'Phnom Penh', category: 'Woven', rating: 3.9, total_orders: 34, compliance_score: 79, status: 'Suspended', ai_score: 42, trend: 'down', created_at: '2022-04-18' },
  { id: 'SUP-006', name: 'Global Stitch Ltd.', country: 'Bangladesh', city: 'Gazipur', category: 'Outerwear', rating: 4.7, total_orders: 91, compliance_score: 97, status: 'Approved', ai_score: 93, trend: 'stable', created_at: '2020-09-05' },
]

export const MOCK_SUPPLIER_INSIGHTS: AiInsight[] = [
  { intent: 'opportunity', text: 'Texport Industries has improved on-time delivery by 14% over 90 days. AI recommends increasing allocation by 20%.', confidence: 89, action: 'View analysis' },
  { intent: 'warning', text: 'Denim World Co. compliance score dropped 6 points this quarter. Risk of audit failure is elevated.', confidence: 82, action: 'Schedule audit' },
  { intent: 'action', text: 'Sunrise Apparel has been suspended for 47 days. AI suggests initiating replacement sourcing for Woven category.', confidence: 95, action: 'Find alternatives' },
  { intent: 'insight', text: 'Bangladesh-based suppliers collectively outperform Vietnam by 8.3% on fulfillment speed for Woven orders.', confidence: 87 },
]

// ── Orders ────────────────────────────────────────────────────────────────────
export const MOCK_ORDERS: SalesOrder[] = [
  { id: 'PO-4521', buyer_id: 'BUY-001', buyer_name: 'Zara International', product: 'Cotton Woven Shirts', quantity: 4800, total_value: 48200, status: 'In Production', ship_date: '2024-07-15', order_date: '2024-06-10', delay_risk: 12, on_time: true },
  { id: 'PO-4520', buyer_id: 'BUY-002', buyer_name: 'H&M Group', product: 'Denim Jackets', quantity: 2400, total_value: 72000, status: 'Shipped', ship_date: '2024-06-20', order_date: '2024-06-08', delay_risk: 4, on_time: true },
  { id: 'PO-4519', buyer_id: 'BUY-003', buyer_name: 'Marks & Spencer', product: 'Polo T-Shirts', quantity: 6000, total_value: 36000, status: 'Confirmed', ship_date: '2024-07-30', order_date: '2024-06-07', delay_risk: 61, on_time: false },
  { id: 'PO-4518', buyer_id: 'BUY-004', buyer_name: 'Gap Inc.', product: 'Chino Trousers', quantity: 3200, total_value: 64000, status: 'Delivered', ship_date: '2024-06-01', order_date: '2024-06-05', delay_risk: 0, on_time: true },
  { id: 'PO-4517', buyer_id: 'BUY-005', buyer_name: 'Next PLC', product: 'Fleece Hoodies', quantity: 1800, total_value: 54000, status: 'Pending', ship_date: '2024-08-10', order_date: '2024-06-03', delay_risk: 78, on_time: false },
  { id: 'PO-4516', buyer_id: 'BUY-006', buyer_name: 'Primark', product: 'Jersey Dresses', quantity: 8400, total_value: 42000, status: 'In Production', ship_date: '2024-07-25', order_date: '2024-06-01', delay_risk: 23, on_time: true },
  { id: 'PO-4515', buyer_id: 'BUY-002', buyer_name: 'H&M Group', product: 'Linen Blazers', quantity: 600, total_value: 28800, status: 'Delivered', ship_date: '2024-05-28', order_date: '2024-05-20', delay_risk: 0, on_time: true },
]

export const MOCK_ORDER_INSIGHTS: AiInsight[] = [
  { intent: 'warning', text: 'PO-4517 (Next PLC) has a 78% delay probability. Current production velocity is 34% below required pace.', confidence: 78, action: 'Escalate to supplier' },
  { intent: 'warning', text: 'PO-4519 (M&S Polo T-Shirts) shows 61% delay risk. Fabric sourcing bottleneck detected at Texport.', confidence: 61, action: 'View bottleneck' },
  { intent: 'insight', text: 'H&M Group orders have a 96% on-time delivery rate — highest in portfolio. AI recommends as benchmark.', confidence: 96 },
  { intent: 'opportunity', text: 'Consolidating PO-4516 and PO-4521 shipments could reduce logistics cost by an estimated $3,200.', confidence: 82, action: 'Analyze consolidation' },
]

// ── Invoices ──────────────────────────────────────────────────────────────────
export const MOCK_INVOICES: SalesInvoice[] = [
  { id: 'INV-2024-0901', order_id: 'PO-4521', buyer_id: 'BUY-001', buyer_name: 'Zara International', amount: 48200, due_date: '2024-07-10', issued_date: '2024-06-10', status: 'Pending', payment_probability: 94 },
  { id: 'INV-2024-0900', order_id: 'PO-4520', buyer_id: 'BUY-002', buyer_name: 'H&M Group', amount: 72000, due_date: '2024-07-08', issued_date: '2024-06-08', status: 'Approved', payment_probability: 98 },
  { id: 'INV-2024-0899', order_id: 'PO-4519', buyer_id: 'BUY-003', buyer_name: 'Marks & Spencer', amount: 36000, due_date: '2024-07-07', issued_date: '2024-06-07', status: 'Paid', payment_probability: 100 },
  { id: 'INV-2024-0898', order_id: 'PO-4518', buyer_id: 'BUY-004', buyer_name: 'Gap Inc.', amount: 64000, due_date: '2024-06-05', issued_date: '2024-05-05', status: 'Overdue', payment_probability: 61 },
  { id: 'INV-2024-0897', order_id: 'PO-4517', buyer_id: 'BUY-005', buyer_name: 'Next PLC', amount: 54000, due_date: '2024-08-03', issued_date: '2024-06-03', status: 'Draft', payment_probability: 88 },
  { id: 'INV-2024-0896', order_id: 'PO-4516', buyer_id: 'BUY-006', buyer_name: 'Primark', amount: 42000, due_date: '2024-07-01', issued_date: '2024-06-01', status: 'Paid', payment_probability: 100 },
  { id: 'INV-2024-0895', order_id: 'PO-4515', buyer_id: 'BUY-002', buyer_name: 'H&M Group', amount: 28800, due_date: '2024-06-20', issued_date: '2024-05-20', status: 'Paid', payment_probability: 100 },
]

export const MOCK_INVOICE_INSIGHTS: AiInsight[] = [
  { intent: 'warning', text: 'Gap Inc. INV-2024-0898 is 12 days overdue ($64,000). AI payment probability dropped to 61% — escalation recommended.', confidence: 61, action: 'Send escalation' },
  { intent: 'opportunity', text: 'H&M Group has a 98% on-time payment rate. AI recommends offering early payment discount to improve cash flow.', confidence: 91, action: 'Configure discount' },
  { intent: 'insight', text: 'Average days-to-payment across all buyers is 28.4 days. Industry benchmark is 32 days — you are outperforming.', confidence: 88 },
  { intent: 'action', text: '3 invoices totaling $120,200 are due within 7 days. AI can auto-send payment reminders based on buyer preferences.', confidence: 99, action: 'Enable auto-reminders' },
]

// ── Finished Goods ────────────────────────────────────────────────────────────
export const MOCK_FINISHED_GOODS: FinishedGoods[] = [
  { id: 'FG-1001', name: 'Cotton Oxford Shirt - White L', sku: 'SKU-001-WL', warehouse: 'WH-Dhaka', total_quantity: 2400, reserved_quantity: 800, available_quantity: 1600, status: 'In Stock', demand_forecast_30d: 1200, days_of_stock_left: 40 },
  { id: 'FG-1002', name: 'Slim Fit Denim Jeans - Indigo 32', sku: 'SKU-002-I32', warehouse: 'WH-Chittagong', total_quantity: 1200, reserved_quantity: 1200, available_quantity: 0, status: 'Reserved', demand_forecast_30d: 800, days_of_stock_left: 0 },
  { id: 'FG-1003', name: 'Polo T-Shirt - Navy M', sku: 'SKU-003-NM', warehouse: 'WH-Dhaka', total_quantity: 180, reserved_quantity: 0, available_quantity: 180, status: 'Low Stock', demand_forecast_30d: 600, days_of_stock_left: 9 },
  { id: 'FG-1004', name: 'Fleece Hoodie - Charcoal XL', sku: 'SKU-004-CXL', warehouse: 'WH-Gazipur', total_quantity: 3600, reserved_quantity: 600, available_quantity: 3000, status: 'In Stock', demand_forecast_30d: 900, days_of_stock_left: 100 },
  { id: 'FG-1005', name: 'Chino Trousers - Khaki 34', sku: 'SKU-005-K34', warehouse: 'WH-Dhaka', total_quantity: 0, reserved_quantity: 0, available_quantity: 0, status: 'Out of Stock', demand_forecast_30d: 400, days_of_stock_left: 0 },
  { id: 'FG-1006', name: 'Linen Blazer - Beige 40', sku: 'SKU-006-B40', warehouse: 'WH-Chittagong', total_quantity: 420, reserved_quantity: 120, available_quantity: 300, status: 'In Stock', demand_forecast_30d: 200, days_of_stock_left: 45 },
]

export const MOCK_FINISHED_GOODS_INSIGHTS: AiInsight[] = [
  { intent: 'warning', text: 'Polo T-Shirt (Navy M) has only 9 days of stock remaining at current demand velocity. Reorder recommended immediately.', confidence: 93, action: 'Trigger reorder' },
  { intent: 'warning', text: 'Chino Trousers (Khaki 34) is out of stock with 400 units of forecasted demand. Revenue at risk: ~$18,000.', confidence: 97, action: 'Expedite production' },
  { intent: 'insight', text: 'Fleece Hoodie (Charcoal XL) has 100 days of stock. AI suggests reallocating warehouse space to higher-velocity SKUs.', confidence: 84, action: 'Optimize allocation' },
  { intent: 'opportunity', text: 'Cotton Oxford Shirt demand is forecasted to increase 28% in Q3 based on buyer order patterns. Consider pre-building stock.', confidence: 79, action: 'Model demand' },
]

// ── Products ──────────────────────────────────────────────────────────────────
export const MOCK_PRODUCTS: TechPack[] = [
  { id: 'SKU-001', product_id: 'SKU-001', product_name: 'Cotton Oxford Shirt', version: '1.0', category: 'Woven', fabric: '100% Cotton', gsm: 140, color: 'White', moq: 500, unit_price: 8.50, status: 'Active', ai_demand: 'High', trend_score: 92, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-002', product_id: 'SKU-002', product_name: 'Slim Fit Denim Jeans', version: '1.0', category: 'Denim', fabric: '98% Cotton 2% Elastane', gsm: 320, color: 'Indigo', moq: 300, unit_price: 14.20, status: 'Active', ai_demand: 'High', trend_score: 88, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-003', product_id: 'SKU-003', product_name: 'Polo T-Shirt', version: '1.0', category: 'Knit', fabric: 'Pique Cotton', gsm: 220, color: 'Navy', moq: 1000, unit_price: 5.80, status: 'Active', ai_demand: 'Medium', trend_score: 74, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-004', product_id: 'SKU-004', product_name: 'Fleece Hoodie', version: '1.0', category: 'Outerwear', fabric: 'Polyester Fleece', gsm: 280, color: 'Charcoal', moq: 200, unit_price: 18.90, status: 'Active', ai_demand: 'High', trend_score: 95, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-005', product_id: 'SKU-005', product_name: 'Chino Trousers', version: '1.0', category: 'Woven', fabric: '97% Cotton 3% Elastane', gsm: 240, color: 'Khaki', moq: 400, unit_price: 11.40, status: 'Inactive', ai_demand: 'Low', trend_score: 41, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-006', product_id: 'SKU-006', product_name: 'Linen Blazer', version: '1.0', category: 'Woven', fabric: '55% Linen 45% Cotton', gsm: 200, color: 'Beige', moq: 150, unit_price: 28.00, status: 'Active', ai_demand: 'Medium', trend_score: 67, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-007', product_id: 'SKU-007', product_name: 'Jersey Dress', version: '1.0', category: 'Knit', fabric: 'Viscose Jersey', gsm: 180, color: 'Black', moq: 600, unit_price: 9.20, status: 'Active', ai_demand: 'High', trend_score: 89, created_at: '2023-01-01', updated_at: '2024-01-01' },
  { id: 'SKU-008', product_id: 'SKU-008', product_name: 'Puffer Jacket', version: '1.0', category: 'Outerwear', fabric: 'Nylon Shell', gsm: 0, color: 'Olive', moq: 100, unit_price: 42.00, status: 'Active', ai_demand: 'Medium', trend_score: 71, created_at: '2023-01-01', updated_at: '2024-01-01' },
]

export const MOCK_PRODUCT_INSIGHTS: AiInsight[] = [
  { intent: 'opportunity', text: 'Fleece Hoodie has the highest AI trend score (95) driven by buyer search patterns. Recommend increasing catalog visibility.', confidence: 95, action: 'Boost visibility' },
  { intent: 'insight', text: 'Outerwear category shows 34% higher buyer engagement this quarter. AI predicts continued demand growth through Q4.', confidence: 87 },
  { intent: 'warning', text: 'Chino Trousers trend score dropped to 41 — lowest in catalog. Consider reviewing pricing or discontinuing.', confidence: 79, action: 'Review product' },
  { intent: 'action', text: 'Cotton Oxford Shirt and Jersey Dress are frequently co-ordered. AI recommends bundling for buyer proposals.', confidence: 83, action: 'Create bundle' },
]

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const MOCK_DASHBOARD: DashboardData = {
  kpis: {
    total_revenue: 4820000, revenue_change_pct: 12.4,
    active_orders: 284, orders_change: 8,
    active_suppliers: 47, suppliers_change: -2,
    finished_goods_units: 12840, goods_change: 340,
  },
  revenue_chart: [
    { month: 'Jan', revenue: 3200000, forecast: 3100000 },
    { month: 'Feb', revenue: 3800000, forecast: 3600000 },
    { month: 'Mar', revenue: 3500000, forecast: 3700000 },
    { month: 'Apr', revenue: 4100000, forecast: 3900000 },
    { month: 'May', revenue: 4400000, forecast: 4200000 },
    { month: 'Jun', revenue: 4820000, forecast: 4500000 },
    { month: 'Jul', revenue: null, forecast: 4900000 },
    { month: 'Aug', revenue: null, forecast: 5200000 },
  ],
  buyer_mix: [
    { name: "H&M", value: 5200000, color: '#4f46e5' },
    { name: 'Primark', value: 4100000, color: '#7c3aed' },
    { name: 'Gap', value: 3400000, color: '#2563eb' },
    { name: 'Zara', value: 2840000, color: '#0891b2' },
    { name: 'M&S', value: 1980000, color: '#059669' },
  ],
  operational_metrics: [
    { label: 'On-time delivery rate', value: 94.2, unit: '%', color: '#16a34a', confidence: 97 },
    { label: 'Avg. order fulfillment', value: 18, unit: ' days', color: '#4f46e5', confidence: 88 },
    { label: 'Supplier compliance', value: 87.5, unit: '%', color: '#d97706', confidence: 92 },
    { label: 'Forecast accuracy', value: 91.3, unit: '%', color: '#0891b2', confidence: 91 },
    { label: 'Inventory turnover', value: 6.2, unit: 'x', color: '#7c3aed', confidence: 85 },
    { label: 'Open invoices', value: 23, unit: '', color: '#dc2626', confidence: 99 },
  ],
  recent_orders: MOCK_ORDERS.slice(0, 5),
}

export const MOCK_DASHBOARD_INSIGHTS: AiInsight[] = [
  { intent: 'opportunity', text: 'Revenue is tracking 7.2% above AI forecast for June. H&M Group accounts for 38% of the outperformance — consider capacity reallocation.', confidence: 91, action: 'Run capacity analysis' },
  { intent: 'warning', text: 'PO-4517 (Next PLC, Fleece Hoodies) has a 78% probability of missing ship date based on current production velocity.', confidence: 78, action: 'View order details' },
  { intent: 'insight', text: 'Supplier Texport Industries shows a 14% improvement in on-time delivery over 90 days. AI recommends increasing allocation.', confidence: 85, action: 'Analyze supplier' },
  { intent: 'action', text: '3 invoices totaling $142,000 are approaching due dates within 7 days. Automated reminders can be triggered.', confidence: 99, action: 'Send reminders' },
]

// ── Helper: wrap array in paginated shape ─────────────────────────────────────
export function mockPage<T>(items: T[], page = 1, page_size = 10, search = '', searchFn?: (item: T, q: string) => boolean): PaginatedResponse<T> {
  const filtered = search && searchFn ? items.filter(i => searchFn(i, search.toLowerCase())) : items
  const total = filtered.length
  const total_pages = Math.ceil(total / page_size) || 1
  const data = filtered.slice((page - 1) * page_size, page * page_size)
  return { data, total, page, page_size, total_pages }
}
