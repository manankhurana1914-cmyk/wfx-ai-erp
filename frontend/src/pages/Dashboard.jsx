import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KpiCard } from '@/components/ui/KpiCard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard, AIInlineTag } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { formatCurrency, formatDate, cn } from '@/utils'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { DollarSign, ShoppingCart, Factory, Package, Download, BarChart2, Sparkles, ArrowUpRight, X, Printer } from 'lucide-react'
import { useDashboard, useDashboardInsights } from '@/hooks/useApi'

const STATUS_VARIANT = {
  'In Production': 'blue', Shipped: 'purple', Confirmed: 'yellow', Delivered: 'green', Pending: 'default',
}

const safeNum = (v, fallback = 0) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
const safeDate = (v) => {
  if (!v) return '—'
  try { return formatDate(v) } catch { return '—' }
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-lg px-3 py-2.5 text-xs">
      <div className="font-semibold text-[#0f172a] mb-1.5">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-[#64748b] capitalize">{p.dataKey}:</span>
          <span className="font-medium text-[#0f172a]">{formatCurrency(safeNum(p.value))}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard()
  const { data: insights } = useDashboardInsights()
  const [showReport, setShowReport] = useState(false)
  const [showAIInsights, setShowAIInsights] = useState(false)
  const navigate = useNavigate()

  const d = data ?? {}

  const totalRevenue   = safeNum(d.total_revenue)
  const totalOrders    = safeNum(d.total_orders)
  const totalSuppliers = safeNum(d.total_suppliers)
  const totalProducts  = safeNum(d.total_products)
  const totalBuyers    = safeNum(d.total_buyers)
  const totalInvoices  = safeNum(d.total_invoices)

  const revenueChart = Array.isArray(d.revenue_chart) && d.revenue_chart.length > 0 ? d.revenue_chart : []
  const buyerMix     = Array.isArray(d.buyer_mix) ? d.buyer_mix : []
  const opMetrics    = Array.isArray(d.operational_metrics) && d.operational_metrics.length > 0
    ? d.operational_metrics
    : [
        { label: 'Orders',         value: totalOrders,    unit: '', color: '#4f46e5', confidence: 100 },
        { label: 'Suppliers',      value: totalSuppliers, unit: '', color: '#0891b2', confidence: 100 },
        { label: 'Finished Goods', value: totalProducts,  unit: '', color: '#16a34a', confidence: 100 },
        { label: 'Invoices',       value: totalInvoices,  unit: '', color: '#d97706', confidence: 100 },
      ]
  const recentOrders  = Array.isArray(d.recent_orders) ? d.recent_orders : []
  // insights: /dashboard/insights calls getData() internally, so always populated
  const dashInsights = Array.isArray(insights) && insights.length > 0
    ? insights
    : (Array.isArray(d.insights) ? d.insights : [])

  const buyerMixTotal = buyerMix.reduce((sum, item) => sum + safeNum(item?.value), 0)

    const handleExportData = () => {
      let csvContent = "";
      csvContent += "WFX AI ERP - Dashboard Data Export\n";
      csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;

      csvContent += "--- KEY PERFORMANCE INDICATORS ---\n";
      csvContent += "Metric,Value\n";
      csvContent += `Total Revenue,${totalRevenue}\n`;
      csvContent += `Total Orders,${totalOrders}\n`;
      csvContent += `Active Suppliers,${totalSuppliers}\n`;
      csvContent += `Finished Goods Catalog,${totalProducts}\n\n`;

      csvContent += "--- MONTHLY REVENUE TREND ---\n";
      csvContent += "Month,Revenue ($)\n";
      revenueChart.forEach(row => {
        csvContent += `${row.month},${row.revenue}\n`;
      });
      csvContent += "\n";

      csvContent += "--- BUYER REVENUE MIX ---\n";
      csvContent += "Buyer Name,Revenue ($)\n";
      buyerMix.forEach(row => {
        csvContent += `"${row.name}",${row.value}\n`;
      });
      csvContent += "\n";

      csvContent += "--- OPERATIONAL HEALTH ---\n";
      csvContent += "Metric,Value\n";
      opMetrics.forEach(row => {
        csvContent += `${row.label},${row.value}\n`;
      });
      csvContent += "\n";

      csvContent += "--- RECENT ORDERS ---\n";
      csvContent += "Order Number,Buyer,Product,Quantity,Total Value ($),Status,Shipment Date\n";
      recentOrders.forEach(order => {
        const orderNum = order.order_number ?? order.id ?? "";
        const buyerName = order.buyer_name ?? order.buyer ?? "";
        const product = order.product ?? order.style_number ?? "";
        const qty = order.quantity ?? 0;
        const val = order.total_value ?? (qty * (order.unit_price ?? 0));
        const status = order.status ?? "";
        const shipDate = order.ship_date ?? order.shipment_date ?? "";
        csvContent += `"${orderNum}","${buyerName}","${product}",${qty},${val},"${status}","${shipDate}"\n`;
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `wfx_erp_dashboard_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    return (
      <div className="space-y-6 stagger">
        <PageHeader
          title="Command Center"
          subtitle={`${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · Live data from Supabase`}
          aiStatus
          actions={[
            { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
            { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
            { label: 'AI Insights', icon: Sparkles, onClick: () => setShowAIInsights(true) },
          ]}
        />

      {/* KPIs */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            change={`${totalInvoices} invoices`}
            changeLabel="total invoiced"
            trend="up"
            icon={DollarSign}
          />
          <KpiCard
            title="Total Orders"
            value={totalOrders.toLocaleString()}
            change={`${totalBuyers} buyers`}
            changeLabel="active buyers"
            trend="up"
            icon={ShoppingCart}
          />
          <KpiCard
            title="Active Suppliers"
            value={totalSuppliers.toLocaleString()}
            change="live"
            changeLabel="from Supabase"
            trend="up"
            icon={Factory}
          />
          <KpiCard
            title="Finished Goods"
            value={totalProducts.toLocaleString()}
            change="live"
            changeLabel="total styles"
            trend="up"
            icon={Package}
          />
        </div>
      )}

      {/* Revenue chart + Buyer mix */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Revenue by Month</CardTitle>
                <p className="text-xs text-[#94a3b8] mt-0.5">Aggregated from invoice amounts via order shipment dates</p>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-[#64748b]">
                <span className="w-3 h-0.5 bg-[#4f46e5] rounded inline-block" />Actual
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[230px] flex items-center justify-center text-xs text-[#94a3b8]">Loading…</div>
            ) : revenueChart.length === 0 ? (
              <div className="h-[230px] flex items-center justify-center text-xs text-[#94a3b8]">
                No monthly revenue data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={revenueChart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} fill="url(#revGrad)" dot={false} activeDot={{ r: 4, fill: '#4f46e5', strokeWidth: 0 }} connectNulls />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Buyer Revenue Mix</CardTitle>
              <AIInlineTag confidence={94} label="ranked" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="text-xs text-[#94a3b8]">Loading…</div>
            ) : buyerMix.length === 0 ? (
              <div className="text-xs text-[#94a3b8]">No buyer revenue data</div>
            ) : buyerMix.map(b => {
              const value = safeNum(b?.value)
              const pct = buyerMixTotal > 0 ? Math.round((value / buyerMixTotal) * 100) : 0
              return (
                <div key={b.name ?? 'Other'}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: b.color ?? '#4f46e5' }} />
                      <span className="font-medium text-[#0f172a] truncate max-w-[100px]">{b.name ?? 'Other'}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[#64748b]">{formatCurrency(value)}</span>
                      <span className="font-semibold text-[#0f172a] w-8 text-right">{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-[#f1f3f5] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: b.color ?? '#4f46e5' }} />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {/* AI Insights + Ops metrics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <AIInsightCard title="AI Signals · Dashboard" insights={dashInsights} className="xl:col-span-1" />

        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Operational Health</CardTitle>
              <span className="text-xs text-[#94a3b8]">Live counts</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {opMetrics.map(({ label, value, unit, color, confidence }) => {
                const metricValue = safeNum(value)
                const metricUnit  = unit ?? ''
                const maxVal = opMetrics.reduce((m, x) => Math.max(m, safeNum(x.value)), 1)
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-[#64748b]">{label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#0f172a]">{metricValue.toLocaleString()}{metricUnit}</span>
                        <AIInlineTag confidence={safeNum(confidence, 100)} />
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#f1f3f5] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min((metricValue / maxVal) * 100, 100)}%`, backgroundColor: color ?? '#4f46e5' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <p className="text-xs text-[#94a3b8] mt-0.5">Latest 5 orders</p>
            </div>
            <a href="/orders" className="text-xs text-[#4f46e5] hover:underline font-medium flex items-center gap-1">
              View all <ArrowUpRight size={11} />
            </a>
          </div>
        </CardHeader>
        {recentOrders.length === 0 ? (
          <div className="px-6 py-8 text-xs text-[#94a3b8]">No recent orders</div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Order</TableHeader>
                <TableHeader>Buyer</TableHeader>
                <TableHeader>Style</TableHeader>
                <TableHeader>Qty</TableHeader>
                <TableHeader>Value</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Ship Date</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentOrders.map((order, idx) => {
                const orderNum = order.order_number ?? order.id ?? `#${idx + 1}`
                const qty      = safeNum(order.quantity)
                const value    = safeNum(order.total_value) || safeNum(order.quantity) * safeNum(order.unit_price)
                return (
                  <TableRow key={String(orderNum) + idx}>
                    <TableCell><span className="font-mono text-xs text-[#4f46e5] font-semibold">{String(orderNum)}</span></TableCell>
                    <TableCell><span className="font-medium text-sm">{order.buyer_name ?? order.buyer ?? '—'}</span></TableCell>
                    <TableCell className="text-[#64748b] text-sm">{order.product ?? order.style_number ?? '—'}</TableCell>
                    <TableCell className="text-[#64748b]">{qty.toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">{value > 0 ? formatCurrency(value) : '—'}</TableCell>
                    <TableCell>
                      {order.status
                        ? <Badge variant={STATUS_VARIANT[order.status] ?? 'default'}>{order.status}</Badge>
                        : <span className="text-xs text-[#94a3b8]">—</span>}
                    </TableCell>
                    <TableCell className="text-[#64748b] text-xs">
                      {safeDate(order.ship_date ?? order.shipment_date)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* ── Report Modal ────────────────────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Executive Summary Report</span>
              </div>
              <button onClick={() => setShowReport(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            {/* Printable Area */}
            <div id="print-report-area" className="flex-1 overflow-y-auto p-8 space-y-6">
              {/* Report Header */}
              <div className="border-b-2 border-[#4f46e5] pb-4 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f172a] uppercase tracking-wide">WFX AI ERP</h2>
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">Command Center Operations Report</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Time:</strong> {new Date().toLocaleTimeString()}</p>
                  <p><strong>Scope:</strong> Global Enterprise Analytics</p>
                </div>
              </div>

              {/* Executive Summary Narrative */}
              <div className="bg-slate-50 border-l-4 border-[#4f46e5] p-4 rounded-r-lg">
                <h3 className="text-xs font-bold text-[#0f172a] uppercase mb-1.5 tracking-wider">Executive Summary</h3>
                <p className="text-sm text-[#374151] leading-relaxed">
                  This operational summary provides a status update on WFX AI ERP's primary performance metrics. 
                  Cumulative invoiced revenue is <strong className="font-semibold">{formatCurrency(totalRevenue)}</strong> across <strong className="font-semibold">{totalInvoices}</strong> completed invoices. 
                  Order pipelines are robust with <strong className="font-semibold">{totalOrders}</strong> total sales orders placed, active client accounts stand at <strong className="font-semibold">{totalBuyers}</strong> buyers, 
                  and supply chain operations are supported by <strong className="font-semibold">{totalSuppliers}</strong> active suppliers supplying a catalog of <strong className="font-semibold">{totalProducts}</strong> distinct styles.
                </p>
              </div>

              {/* Two Column Section */}
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Financial Highlights</h4>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Total Invoiced Revenue</span>
                      <span className="font-semibold text-[#0f172a]">{formatCurrency(totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Total Finished Goods Styles</span>
                      <span className="font-semibold text-[#0f172a]">{totalProducts}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Active Customer Accounts</span>
                      <span className="font-semibold text-[#0f172a]">{totalBuyers} buyers</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Supply Chain Status</h4>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Total Placed Orders</span>
                      <span className="font-semibold text-[#0f172a]">{totalOrders}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Registered Suppliers</span>
                      <span className="font-semibold text-[#0f172a]">{totalSuppliers} suppliers</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748b]">Completed Invoices</span>
                      <span className="font-semibold text-[#0f172a]">{totalInvoices}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders Table inside Report */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Recent Transactions Summary</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Order</th>
                      <th className="py-2">Buyer</th>
                      <th className="py-2">Style</th>
                      <th className="py-2">Qty</th>
                      <th className="py-2">Value</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order, idx) => {
                      const orderNum = order.order_number ?? order.id ?? `#${idx + 1}`
                      const qty      = safeNum(order.quantity)
                      const value    = safeNum(order.total_value) || safeNum(order.quantity) * safeNum(order.unit_price)
                      return (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-2 font-mono">{String(orderNum)}</td>
                          <td className="py-2 font-medium">{order.buyer_name ?? order.buyer ?? '—'}</td>
                          <td className="py-2 text-[#64748b]">{order.product ?? order.style_number ?? '—'}</td>
                          <td className="py-2">{qty.toLocaleString()}</td>
                          <td className="py-2 font-semibold">{value > 0 ? formatCurrency(value) : '—'}</td>
                          <td className="py-2">{order.status ?? '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Report Footer */}
              <div className="text-center text-[10px] text-[#94a3b8] pt-6 border-t border-gray-100">
                WFX AI ERP Autonomous System Report · Confidential · Internal Corporate Use Only
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-end gap-2.5">
              <button onClick={() => setShowReport(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
              <button onClick={() => window.print()} className="px-4 py-2 bg-gradient-to-r from-[#4f46e5] to-[#6366f1] hover:from-[#4338ca] hover:to-[#4f46e5] rounded-lg text-xs font-semibold text-white shadow-md flex items-center gap-1.5 transition-all cursor-pointer">
                <Printer size={12} /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── AI Insights Modal ──────────────────────────────────────────────── */}
      {showAIInsights && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">WFX AI Strategic Analytics</span>
              </div>
              <button onClick={() => setShowAIInsights(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">AI Business Intelligence Insights</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Real-time signals and strategic recommendations compiled from your ERP transaction data.</p>
              </div>

              <div className="space-y-3.5">
                {dashInsights.map((insight, idx) => {
                  const isWarning = insight.intent === "warning";
                  const isOpportunity = insight.intent === "opportunity";
                  let bgClass = "bg-[#f8f9fa] border-gray-200";
                  let iconColor = "text-[#6366f1]";
                  let tagColor = "bg-[#eef2ff] text-[#4f46e5] border-[#c7d2fe]";
                  let label = "Insight";
                  
                  if (isWarning) {
                    bgClass = "bg-red-50/50 border-red-100";
                    iconColor = "text-red-500";
                    tagColor = "bg-red-50 text-red-700 border-red-200";
                    label = "Warning";
                  } else if (isOpportunity) {
                    bgClass = "bg-emerald-50/50 border-emerald-100";
                    iconColor = "text-emerald-500";
                    tagColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                    label = "Opportunity";
                  }
                  
                  return (
                    <div key={idx} className={cn("p-4 rounded-xl border flex gap-3", bgClass)}>
                      <div className="mt-0.5 shrink-0">
                        <Sparkles size={15} className={iconColor} />
                      </div>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500">{label}</span>
                          <span className={cn("text-[9px] px-2 py-0.5 rounded-full border font-semibold shrink-0", tagColor)}>
                            {insight.confidence}% confidence
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#0f172a] leading-relaxed">{insight.text}</p>
                        
                        {/* Strategic Actionable Recommendation */}
                        <div className="text-xs text-[#64748b] mt-2 pt-2 border-t border-dashed border-gray-200">
                          <strong>Actionable Recommendation:</strong>{" "}
                          {isWarning && "Initiate supplier acquisition workflow to establish multi-sourced resilience for at-risk SKU families."}
                          {isOpportunity && "Prepare specialized enterprise contract proposals for this customer account to secure long-term revenue commitments."}
                          {!isWarning && !isOpportunity && "Review billing timelines and standard credit terms with customer accounts department to optimize invoice settlement cycles."}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowAIInsights(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Open Interactive AI Chatbot →
              </button>
              <button onClick={() => setShowAIInsights(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
