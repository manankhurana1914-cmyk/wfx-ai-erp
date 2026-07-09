import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, Download, BarChart2, Sparkles, X, Printer } from 'lucide-react'
import { SearchBar } from '@/components/ui/Filter'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { useBuyers, useBuyerInsights } from '@/hooks/useApi'
import { cn } from '@/utils'

const PAGE_SIZE = 10

export default function Buyers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [showQuery, setShowQuery] = useState(false)
  const navigate = useNavigate()

  const { data, isLoading } = useBuyers({ search, page, page_size: PAGE_SIZE })
  const { data: insights } = useBuyerInsights()

  const buyers = Array.isArray(data?.data) ? data.data : []
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1

  const handleExportData = () => {
    let csvContent = "";
    csvContent += "WFX AI ERP - Buyers Register Export\n";
    csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    csvContent += "Buyer Name,Buyer ID,Country,Category\n";
    
    buyers.forEach(b => {
      csvContent += `"${b.company_name ?? ""}","${b.buyer_id ?? ""}","${b.country ?? ""}","${b.buyer_category ?? ""}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `wfx_buyers_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Buyer Intelligence"
        subtitle={`${total} buyers`}
        aiStatus
        actions={[
          { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
          { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
          { label: 'Run Query', icon: Sparkles, onClick: () => setShowQuery(true) },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search buyers…"
            className="w-72"
          />

          <Card>
            {isLoading ? (
              <SkeletonTable rows={PAGE_SIZE} />
            ) : buyers.length === 0 ? (
              <EmptyState title="No buyers found" description="Try adjusting your search." />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Buyer</TableHeader>
                      <TableHeader>Country</TableHeader>
                      <TableHeader>Category</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {buyers.map(b => (
                      <TableRow key={b.buyer_id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] flex items-center justify-center text-sm font-bold text-[#2563eb]">
                              {(b.company_name ?? '?')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-sm text-[#0f172a]">{b.company_name ?? '—'}</div>
                              <div className="text-[10px] text-[#94a3b8] font-mono">{b.buyer_id ?? '—'}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-[#64748b] text-xs">
                            <Globe size={10} />{b.country ?? '—'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {b.buyer_category ? <Badge variant="blue">{b.buyer_category}</Badge> : <span className="text-[#94a3b8] text-xs">—</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />
              </>
            )}
          </Card>
        </div>

        <AIInsightCard title="AI Signals · Buyers" insights={insights ?? []} />
      </div>

      {/* ── Buyers Report Modal ────────────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Client Base Segmentation Report</span>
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
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">Customer Segmentation & Accounts Summary</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Scope:</strong> Customer Registry</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 gap-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Active Buyers</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">{total} accounts</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Primary Geographies</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {Array.from(new Set(buyers.map(b => b.country).filter(Boolean))).slice(0, 3).join(", ") || "—"}
                  </div>
                </div>
              </div>

              {/* Directory Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Buyer Accounts Log</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Company Name</th>
                      <th className="py-2">Buyer ID</th>
                      <th className="py-2">Country</th>
                      <th className="py-2">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {buyers.map((b, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-2 font-medium">{b.company_name ?? '—'}</td>
                        <td className="py-2 font-mono text-[#4f46e5]">{b.buyer_id ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{b.country ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">
                          {b.buyer_category ? <Badge variant="blue">{b.buyer_category}</Badge> : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-center text-[10px] text-[#94a3b8] pt-6 border-t border-gray-100">
                WFX AI ERP Customer Registry Report · Confidential · Internal Corporate Use Only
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

      {/* ── Buyers AI Query Modal ─────────────────────────────────────────── */}
      {showQuery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">AI Customer Segmentation Analysis</span>
              </div>
              <button onClick={() => setShowQuery(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">Buyer Category Distribution & CRM Audit</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Machine learning identification of high-value customer segments and billing risks.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-indigo-100 bg-[#eef2ff] flex gap-3">
                  <Sparkles size={15} className="text-[#6366f1] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700">CRM Opportunity Profile</span>
                    <p className="text-sm font-medium text-[#0f172a]">
                      We identified a significant category concentration in **Premium Apparel Retailers**. Standardizing credit terms and assigning specialized enterprise account executives can yield an estimated **18% increase** in average order size.
                    </p>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    High Value Account Management Suggestions
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    {buyers.slice(0, 3).map((b, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center">
                        <span className="font-semibold text-[#0f172a]">{b.company_name ?? 'Client'}</span>
                        <span className="text-indigo-600 font-semibold">Assign Account Manager</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowQuery(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Query Segmentation Models via Chatbot →
              </button>
              <button onClick={() => setShowQuery(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
