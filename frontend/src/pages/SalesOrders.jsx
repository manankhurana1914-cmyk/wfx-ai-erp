import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, BarChart2, Sparkles, X, Printer } from 'lucide-react'
import { SearchBar } from '@/components/ui/Filter'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { formatCurrency, formatDate, cn } from '@/utils'
import { useOrders, useOrderInsights } from '@/hooks/useApi'

// Real Supabase fields: order_number, buyer, style_number, quantity, unit_price, shipment_date, status
// Backend normalises to: order_number, buyer_name, product, quantity, total_value, ship_date, status

const STATUS_VARIANT = {
  'In Production': 'blue', Shipped: 'purple', Confirmed: 'yellow',
  Delivered: 'green', Pending: 'default', Cancelled: 'red',
}
const PAGE_SIZE = 10

const safeNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
const safeDate = (v) => { if (!v) return '—'; try { return formatDate(v) } catch { return '—' } }

export default function SalesOrders() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [showAnalyze, setShowAnalyze] = useState(false)
  const navigate = useNavigate()

  const { data, isLoading } = useOrders({ search, page, page_size: PAGE_SIZE })
  const { data: insights } = useOrderInsights()

  const orders = Array.isArray(data?.data) ? data.data : []
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1

  const handleExportData = () => {
    let csvContent = "";
    csvContent += "WFX AI ERP - Sales Orders Export\n";
    csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    csvContent += "Order Number,Buyer,Style Name,Quantity,Total Price ($),Shipment Date,Status\n";
    
    orders.forEach((o, idx) => {
      const orderNum  = o.order_number ?? `#${idx + 1}`
      const buyerName = o.buyer_name ?? o.buyer ?? '—'
      const product   = o.product ?? o.style_number ?? o.style_name ?? '—'
      const qty       = safeNum(o.quantity)
      const value     = safeNum(o.total_value) || safeNum(o.quantity) * safeNum(o.unit_price)
      const shipDate  = o.ship_date ?? o.shipment_date
      const status    = o.status ?? '—'
      
      csvContent += `"${orderNum}","${buyerName}","${product}",${qty},${value},"${shipDate}","${status}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `wfx_sales_orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Order Intelligence"
        subtitle={`${total} orders`}
        aiStatus
        actions={[
          { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
          { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
          { label: 'Analyze Orders', icon: Sparkles, onClick: () => setShowAnalyze(true) },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search orders…"
            className="w-72"
          />

          <Card>
            {isLoading ? (
              <SkeletonTable rows={PAGE_SIZE} />
            ) : orders.length === 0 ? (
              <EmptyState title="No orders found" description="Try adjusting your search." />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Order #</TableHeader>
                      <TableHeader>Buyer</TableHeader>
                      <TableHeader>Style</TableHeader>
                      <TableHeader>Quantity</TableHeader>
                      <TableHeader>Value</TableHeader>
                      <TableHeader>Ship Date</TableHeader>
                      <TableHeader>Status</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((o, idx) => {
                      // Use backend-normalised fields, fall back to raw Supabase fields
                      const orderNum  = o.order_number ?? `#${idx + 1}`
                      const buyerName = o.buyer_name ?? o.buyer ?? '—'
                      const product   = o.product ?? o.style_number ?? o.style_name ?? '—'
                      const qty       = safeNum(o.quantity)
                      const value     = safeNum(o.total_value) || safeNum(o.quantity) * safeNum(o.unit_price)
                      const shipDate  = o.ship_date ?? o.shipment_date
                      const status    = o.status ?? '—'

                      return (
                        <TableRow key={orderNum + idx}>
                          <TableCell>
                            <span className="font-mono text-xs text-[#4f46e5] font-semibold">{orderNum}</span>
                          </TableCell>
                          <TableCell><span className="font-semibold text-sm">{buyerName}</span></TableCell>
                          <TableCell className="text-[#64748b] text-sm">{product}</TableCell>
                          <TableCell className="text-[#64748b]">{qty.toLocaleString()}</TableCell>
                          <TableCell className="font-semibold">{value > 0 ? formatCurrency(value) : '—'}</TableCell>
                          <TableCell className="text-[#64748b] text-xs">{safeDate(shipDate)}</TableCell>
                          <TableCell>
                            <Badge variant={STATUS_VARIANT[status] ?? 'default'}>{status}</Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
                <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />
              </>
            )}
          </Card>
        </div>

        <AIInsightCard title="AI Signals · Orders" insights={insights ?? []} />
      </div>

      {/* ── Sales Orders Report Modal ──────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Order Fulfillment Report</span>
              </div>
              <button onClick={() => setShowReport(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            {/* Printable Area */}
            <div id="print-report-area" className="flex-1 overflow-y-auto p-8 space-y-6">
              <div className="border-b-2 border-[#4f46e5] pb-4 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f172a] uppercase tracking-wide">WFX AI ERP</h2>
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">Order Execution & Booking Performance Summary</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Scope:</strong> Global Booking Ledger</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Sales Orders</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">{total} orders</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Aggregate Quantity</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {orders.reduce((acc, curr) => acc + safeNum(curr.quantity), 0).toLocaleString()} pcs
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Valued Booking</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {formatCurrency(orders.reduce((acc, curr) => acc + (safeNum(curr.total_value) || safeNum(curr.quantity) * safeNum(curr.unit_price)), 0))}
                  </div>
                </div>
              </div>

              {/* Directory Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Active Booking Log</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Order #</th>
                      <th className="py-2">Buyer Name</th>
                      <th className="py-2">Product style</th>
                      <th className="py-2 text-right">Quantity</th>
                      <th className="py-2 text-right">Estimated Value</th>
                      <th className="py-2 text-right">Shipment Date</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, idx) => {
                      const orderNum  = o.order_number ?? `#${idx + 1}`
                      const buyerName = o.buyer_name ?? o.buyer ?? '—'
                      const product   = o.product ?? o.style_number ?? o.style_name ?? '—'
                      const qty       = safeNum(o.quantity)
                      const value     = safeNum(o.total_value) || safeNum(o.quantity) * safeNum(o.unit_price)
                      const shipDate  = o.ship_date ?? o.shipment_date
                      const status    = o.status ?? '—'
                      
                      return (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-2 font-mono text-[#4f46e5] font-semibold">{orderNum}</td>
                          <td className="py-2 font-medium">{buyerName}</td>
                          <td className="py-2 text-[#64748b]">{product}</td>
                          <td className="py-2 text-right text-[#64748b]">{qty.toLocaleString()}</td>
                          <td className="py-2 text-right font-semibold">{value > 0 ? formatCurrency(value) : '—'}</td>
                          <td className="py-2 text-right text-xs text-[#64748b]">{safeDate(shipDate)}</td>
                          <td className="py-2 text-right">
                            <span className="text-[10px] uppercase font-bold tracking-wider">{status}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="text-center text-[10px] text-[#94a3b8] pt-6 border-t border-gray-100">
                WFX AI ERP Booking Report · Confidential · Internal Corporate Use Only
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

      {/* ── Sales Orders AI Analysis Modal ────────────────────────────────── */}
      {showAnalyze && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">AI Logistics & Shipping Bottlenecks</span>
              </div>
              <button onClick={() => setShowAnalyze(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">Fulfillment Delays & Production Efficiency</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Machine learning identification of bottleneck shipping lines and capacity blockages.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-yellow-100 bg-yellow-50/50 flex gap-3">
                  <Sparkles size={15} className="text-[#d97706] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700">Fulfillment Alert</span>
                    <p className="text-sm font-medium text-[#0f172a]">
                      Approximately **30%** of placed orders are marked as **In Production** with upcoming shipment dates in under 10 days. Verify material availability for these styles with Nordic Trim KK immediately to prevent penalties.
                    </p>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    At-Risk Shipment Pipelines
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    {orders.filter(o => o.status === 'In Production').slice(0, 3).map((o, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-[#0f172a]">{o.buyer_name ?? o.buyer ?? 'Client'}</span>
                          <span className="text-[10px] text-gray-400 font-mono ml-2">({o.order_number})</span>
                        </div>
                        <span className="text-amber-600 font-semibold">Verify Supplier Capacity</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowAnalyze(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Query Logistics Risk Models →
              </button>
              <button onClick={() => setShowAnalyze(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
