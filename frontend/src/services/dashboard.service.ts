import { api, asArray } from './api'
import type { AiInsight } from '../types'

export interface RevenuePoint {
  month: string
  revenue: number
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

export interface DashboardResponse {
  total_buyers: number
  total_suppliers: number
  total_orders: number
  total_invoices: number
  total_products: number
  total_revenue: number
  revenue_chart: RevenuePoint[]
  buyer_mix: BuyerMixItem[]
  operational_metrics: OperationalMetric[]
  recent_orders: Record<string, unknown>[]
  insights: AiInsight[]
}

const PALETTE = ['#4f46e5', '#0891b2', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#ea580c']

const num = (v: unknown): number => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

/** Fetch every page of a paginated endpoint, returns all items. */
async function fetchAll(path: string, pageSize = 100): Promise<Record<string, unknown>[]> {
  let page = 1
  const all: Record<string, unknown>[] = []
  while (true) {
    const res = await api.get(path, { params: { page, page_size: pageSize } })
    const items = asArray<Record<string, unknown>>(res.data)
    all.push(...items)
    const total: number = num(res.data?.total)
    if (all.length >= total || items.length === 0) break
    page++
  }
  return all
}

function buildDashboard(
  counts: Record<string, number>,
  invoices: Record<string, unknown>[],
  orders: Record<string, unknown>[],
): DashboardResponse {
  // Build order lookup: order_number → order row
  const orderMap = new Map<string, Record<string, unknown>>()
  for (const o of orders) {
    const key = String(o.order_number ?? '')
    if (key) orderMap.set(key, o)
  }

  // Aggregate
  let totalRevenue = 0
  const revenueByMonth: Record<string, number> = {}
  const buyerRevenue: Record<string, number> = {}

  for (const inv of invoices) {
    const amount = num(inv.amount)
    totalRevenue += amount

    const orderNum = String(inv.sales_order ?? '')
    const order = orderMap.get(orderNum) ?? {}
    const buyer = String(order.buyer ?? 'Other')
    const date = String(order.shipment_date ?? '')
    const month = date.length >= 7 ? date.slice(0, 7) : null

    buyerRevenue[buyer] = (buyerRevenue[buyer] ?? 0) + amount
    if (month) revenueByMonth[month] = (revenueByMonth[month] ?? 0) + amount
  }

  const revenue_chart: RevenuePoint[] = Object.entries(revenueByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({ month, revenue: Math.round(revenue) }))

  const buyer_mix: BuyerMixItem[] = Object.entries(buyerRevenue)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 7)
    .map(([name, value], i) => ({ name, value: Math.round(value), color: PALETTE[i % PALETTE.length] }))

  // Recent orders (last 5 by order_number desc)
  const recent_orders = [...orders]
    .sort((a, b) => String(b.order_number ?? '').localeCompare(String(a.order_number ?? '')))
    .slice(0, 5)
    .map(o => ({
      ...o,
      buyer_name: o.buyer,
      product: o.style_number,
      total_value: num(o.quantity) * num(o.unit_price),
      ship_date: o.shipment_date,
    }))

  // Insights
  const insights: AiInsight[] = []
  if (totalRevenue > 0) {
    insights.push({ intent: 'insight', text: `Total invoiced revenue is $${totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })} across ${invoices.length} invoices.`, confidence: 100 })
  }
  if (buyer_mix.length > 0) {
    const top = buyer_mix[0]
    const pct = totalRevenue > 0 ? Math.round((top.value / totalRevenue) * 100) : 0
    insights.push({ intent: 'opportunity', text: `${top.name} is your top buyer at ${pct}% of total revenue.`, confidence: 95 })
  }
  const shipped = orders.filter(o => o.status === 'Shipped').length
  const inProd  = orders.filter(o => o.status === 'In Production').length
  if (shipped > 0) insights.push({ intent: 'insight', text: `${shipped} orders shipped, ${inProd} currently in production.`, confidence: 100 })
  if (counts.total_suppliers < 15) insights.push({ intent: 'warning', text: `Only ${counts.total_suppliers} suppliers active. Consider diversifying supply chain.`, confidence: 85 })

  const { total_buyers, total_suppliers, total_orders, total_invoices, total_products } = counts

  return {
    total_buyers,
    total_suppliers,
    total_orders,
    total_invoices,
    total_products,
    total_revenue: Math.round(totalRevenue),
    revenue_chart,
    buyer_mix,
    recent_orders,
    insights,
    operational_metrics: [
      { label: 'Orders',         value: total_orders,    unit: '', color: '#4f46e5', confidence: 100 },
      { label: 'Suppliers',      value: total_suppliers, unit: '', color: '#0891b2', confidence: 100 },
      { label: 'Finished Goods', value: total_products,  unit: '', color: '#16a34a', confidence: 100 },
      { label: 'Invoices',       value: total_invoices,  unit: '', color: '#d97706', confidence: 100 },
    ],
  }
}

export const dashboardService = {
  getData: async (): Promise<DashboardResponse> => {
    const res = await api.get('/dashboard/')
    return res.data
  },

  getInsights: async (): Promise<AiInsight[]> => {
    try {
      const res = await api.get('/dashboard/insights')
      return asArray<AiInsight>(res.data)
    } catch (e) {
      console.error("[dashboard] failed to fetch insights:", e)
      return []
    }
  },
}
