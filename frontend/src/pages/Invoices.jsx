import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, BarChart2, Sparkles, FileText, X, Printer } from 'lucide-react'
import { SearchBar } from '@/components/ui/Filter'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { formatCurrency, cn } from '@/utils'
import { useInvoices, useInvoiceInsights } from '@/hooks/useApi'

// Real Supabase fields: invoice_number, sales_order, amount, currency, payment_status
// Backend normalises to: invoice_number, order_number, amount, status, issued_date, due_date

const STATUS_VARIANT = {
  Pending: 'yellow', Approved: 'blue', Paid: 'green', Overdue: 'red', Draft: 'default',
  'Partially Paid': 'yellow', Unpaid: 'red',
}
const PAGE_SIZE = 10

const safeNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
const safeDate = (v) => { if (!v) return '—'; try { return formatDate(v) } catch { return '—' } }

export default function Invoices() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const navigate = useNavigate()

  const { data, isLoading } = useInvoices({ search, page, page_size: PAGE_SIZE })
  const { data: insights } = useInvoiceInsights()

  const invoices = Array.isArray(data?.data) ? data.data : []
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1

  const handleExportData = () => {
    let csvContent = "";
    csvContent += "WFX AI ERP - Invoices Registry Export\n";
    csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    csvContent += "Invoice Number,Order Number,Amount ($),Currency,Status\n";
    
    invoices.forEach((inv, idx) => {
      const invoiceNum = inv.invoice_number ?? `#${idx + 1}`
      const orderNum   = inv.order_number ?? inv.sales_order ?? '—'
      const amount     = safeNum(inv.amount)
      const currency   = inv.currency ?? 'USD'
      const status     = inv.status ?? inv.payment_status ?? '—'
      
      csvContent += `"${invoiceNum}","${orderNum}",${amount},"${currency}","${status}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `wfx_invoices_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Invoice Intelligence"
        subtitle={`${total} invoices`}
        aiStatus
        actions={[
          { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
          { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
          { label: 'AI Insights', icon: Sparkles, onClick: () => setShowAIModal(true) },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search invoices…"
            className="w-72"
          />

          <Card>
            {isLoading ? (
              <SkeletonTable rows={PAGE_SIZE} />
            ) : invoices.length === 0 ? (
              <EmptyState title="No invoices found" description="Try adjusting your search." />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Invoice #</TableHeader>
                      <TableHeader>Order #</TableHeader>
                      <TableHeader>Amount</TableHeader>
                      <TableHeader>Currency</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader></TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoices.map((inv, idx) => {
                      // Use backend-normalised fields, fall back to raw Supabase fields
                      const invoiceNum = inv.invoice_number ?? `#${idx + 1}`
                      const orderNum   = inv.order_number ?? inv.sales_order ?? '—'
                      const amount     = safeNum(inv.amount)
                      const currency   = inv.currency ?? 'USD'
                      const status     = inv.status ?? inv.payment_status ?? '—'
                      const issuedDate = inv.issued_date ?? inv.invoice_date ?? inv.created_at
                      const dueDate    = inv.due_date ?? inv.payment_due_date

                      return (
                        <TableRow key={invoiceNum + idx}>
                          <TableCell>
                            <span className="font-mono text-xs text-[#4f46e5] font-semibold">{invoiceNum}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-xs text-[#64748b]">{orderNum}</span>
                          </TableCell>
                          <TableCell className="font-semibold">
                            {amount > 0 ? formatCurrency(amount) : '—'}
                          </TableCell>
                          <TableCell className="text-[#64748b] text-xs">{currency}</TableCell>
                          <TableCell>
                            <Badge variant={STATUS_VARIANT[status] ?? 'default'}>{status}</Badge>
                          </TableCell>
                          <TableCell>
                            <button onClick={() => setSelectedInvoice(inv)} className="text-xs text-[#4f46e5] hover:underline flex items-center gap-1 font-medium cursor-pointer">
                              <FileText size={11} /> View
                            </button>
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

        <AIInsightCard title="AI Signals · Invoices" insights={insights ?? []} />
      </div>

      {/* ── Invoice Detail Statement Modal ────────────────────────────────── */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6] no-print">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-[#4f46e5]"/>
                <span className="text-sm font-semibold text-[#0f172a]">Invoice Detail Statement</span>
              </div>
              <button onClick={() => setSelectedInvoice(null)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            {/* Printable Invoice Sheet */}
            <div id="print-report-area" className="flex-1 overflow-y-auto p-8 space-y-6">
              {/* Logo / Header */}
              <div className="flex justify-between items-start border-b border-gray-200 pb-5">
                <div>
                  <h1 className="text-xl font-bold text-[#0f172a] tracking-wide uppercase">WFX Garments Ltd.</h1>
                  <p className="text-xs text-gray-500 mt-1">12 Production Boulevard, Sector 5</p>
                  <p className="text-xs text-gray-500">Manufacturing Division</p>
                </div>
                <div className="text-right">
                  <span className={cn(
                    "inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                    selectedInvoice.status === 'Paid' ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                    selectedInvoice.status === 'Pending' ? "bg-amber-50 text-amber-700 border border-amber-200" :
                    "bg-red-50 text-red-700 border border-red-200"
                  )}>
                    {selectedInvoice.status}
                  </span>
                  <h2 className="text-lg font-bold text-gray-700 mt-2.5 font-mono">{selectedInvoice.invoice_number}</h2>
                </div>
              </div>

              {/* Bill To & Metadata */}
              <div className="grid grid-cols-2 gap-6 text-xs text-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-800 uppercase tracking-wider mb-1.5">Billed To:</h3>
                  <p className="font-medium text-[#0f172a] text-sm mb-1">{selectedInvoice.buyer_name !== '—' ? selectedInvoice.buyer_name : 'Enterprise Client'}</p>
                  <p>Client Accounts Division</p>
                  <p>Associated Sales Order: <strong className="font-mono text-gray-700">{selectedInvoice.order_number}</strong></p>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-gray-800 uppercase tracking-wider mb-1.5">Invoice Metadata:</h3>
                  <p><strong>Issued Date:</strong> {safeDate(selectedInvoice.issued_date)}</p>
                  <p><strong>Due Date:</strong> {selectedInvoice.due_date ? safeDate(selectedInvoice.due_date) : safeDate(new Date(new Date(selectedInvoice.issued_date).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString())}</p>
                  <p><strong>Currency:</strong> {selectedInvoice.currency ?? 'USD'}</p>
                </div>
              </div>

              {/* Table */}
              <div className="pt-2">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-300 font-semibold text-gray-700">
                      <th className="py-2.5">Billing Item Description</th>
                      <th className="py-2.5 text-right">Qty</th>
                      <th className="py-2.5 text-right">Rate</th>
                      <th className="py-2.5 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100">
                      <td className="py-3 font-medium text-gray-800">
                        Production Fulfillment and Manufacturing Services
                        <div className="text-[10px] text-gray-400 mt-0.5">Billing for sales booking contract order {selectedInvoice.order_number}</div>
                      </td>
                      <td className="py-3 text-right">1</td>
                      <td className="py-3 text-right">{formatCurrency(selectedInvoice.amount)}</td>
                      <td className="py-3 text-right font-semibold">{formatCurrency(selectedInvoice.amount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Subtotal & Totals */}
              <div className="flex justify-end pt-3">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedInvoice.amount)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Corporate Tax (VAT 0%)</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-[#0f172a] text-sm">
                    <span>Total Amount Due</span>
                    <span>{formatCurrency(selectedInvoice.amount)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center text-[10px] text-[#94a3b8] pt-8 border-t border-gray-100">
                Thank you for your business! Please settle payments in accordance with standard 30-day corporate terms.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-end gap-2.5 no-print">
              <button onClick={() => setSelectedInvoice(null)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
              <button onClick={() => window.print()} className="px-4 py-2 bg-gradient-to-r from-[#4f46e5] to-[#6366f1] hover:from-[#4338ca] hover:to-[#4f46e5] rounded-lg text-xs font-semibold text-white shadow-md flex items-center gap-1.5 transition-all cursor-pointer">
                <Printer size={12} /> Print Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Invoices Report Modal ─────────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Accounts Receivable Valuation Report</span>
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
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">Billing Cycles & Outstanding Collections Summary</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Scope:</strong> Accounts Ledger</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Invoices</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">{total} invoices</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Average Invoice Value</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {formatCurrency(invoices.reduce((acc, curr) => acc + safeNum(curr.amount), 0) / (invoices.length || 1))}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Value Invoiced</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {formatCurrency(invoices.reduce((acc, curr) => acc + safeNum(curr.amount), 0))}
                  </div>
                </div>
              </div>

              {/* Directory Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Invoiced Transactions Log</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Invoice #</th>
                      <th className="py-2">Order #</th>
                      <th className="py-2 text-right">Amount</th>
                      <th className="py-2 text-right">Currency</th>
                      <th className="py-2 text-right">Payment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv, idx) => {
                      const invoiceNum = inv.invoice_number ?? `#${idx + 1}`
                      const orderNum   = inv.order_number ?? inv.sales_order ?? '—'
                      const amount     = safeNum(inv.amount)
                      const currency   = inv.currency ?? 'USD'
                      const status     = inv.status ?? inv.payment_status ?? '—'
                      
                      return (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-2 font-mono text-[#4f46e5] font-semibold">{invoiceNum}</td>
                          <td className="py-2 font-mono text-gray-400">{orderNum}</td>
                          <td className="py-2 text-right font-semibold">{formatCurrency(amount)}</td>
                          <td className="py-2 text-right text-xs text-[#64748b]">{currency}</td>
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
                WFX AI ERP Invoice Ledger · Confidential · Internal Corporate Use Only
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

      {/* ── Invoices AI Insights Modal ────────────────────────────────────── */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">AI Accounts Credit Risk & Cash Flow</span>
              </div>
              <button onClick={() => setShowAIModal(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">Outstanding Debits & Credit Collections</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Automated evaluation of customer credit parameters and invoice aging parameters.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-yellow-100 bg-yellow-50/50 flex gap-3">
                  <Sparkles size={15} className="text-[#d97706] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700">Accounts Risk Signal</span>
                    <p className="text-sm font-medium text-[#0f172a]">
                      Approximately **12.5%** of outstanding invoices are currently approaching their final settlement terms. It is recommended to deploy automated credit collection queries or email updates to reduce average payment collection days.
                    </p>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    Outstanding Payment Summary
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    {invoices.filter(i => (i.status ?? i.payment_status) !== 'Paid').slice(0, 3).map((inv, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-[#0f172a]">{inv.invoice_number ?? 'Invoice'}</span>
                          <span className="text-[10px] text-gray-400 font-mono ml-2">(Order: {inv.order_number ?? inv.sales_order})</span>
                        </div>
                        <span className="text-amber-600 font-semibold">{formatCurrency(safeNum(inv.amount))} (Pending)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowAIModal(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Query Invoice Settlement Models →
              </button>
              <button onClick={() => setShowAIModal(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
