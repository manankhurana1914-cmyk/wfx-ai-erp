import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Download, BarChart2, Sparkles, X, Printer } from 'lucide-react'
import { SearchBar } from '@/components/ui/Filter'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { useSuppliers, useSupplierInsights } from '@/hooks/useApi'
import { cn } from '@/utils'

const PAGE_SIZE = 10

export default function Suppliers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [showNetwork, setShowNetwork] = useState(false)
  const navigate = useNavigate()

  const { data, isLoading } = useSuppliers({ search, page, page_size: PAGE_SIZE })
  const { data: insights } = useSupplierInsights()

  const suppliers = Array.isArray(data?.data) ? data.data : []
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1

  const handleExportData = () => {
    let csvContent = "";
    csvContent += "WFX AI ERP - Suppliers Register Export\n";
    csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    csvContent += "Supplier Name,Supplier ID,Country,Contact,Lead Time (Days),Rating\n";
    
    suppliers.forEach(s => {
      csvContent += `"${s.company_name ?? ""}","${s.supplier_id ?? ""}","${s.country ?? ""}","${s.contact ?? ""}",${s.lead_time_days ?? ""},${s.rating ?? ""}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `wfx_suppliers_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Supplier Intelligence"
        subtitle={`${total} suppliers`}
        aiStatus
        actions={[
          { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
          { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
          { label: 'Analyze Network', icon: Sparkles, onClick: () => setShowNetwork(true) },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search suppliers…"
            className="w-72"
          />

          <Card>
            {isLoading ? (
              <SkeletonTable rows={PAGE_SIZE} />
            ) : suppliers.length === 0 ? (
              <EmptyState title="No suppliers found" description="Try adjusting your search." />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Supplier</TableHeader>
                      <TableHeader>Country</TableHeader>
                      <TableHeader>Contact</TableHeader>
                      <TableHeader>Lead Time</TableHeader>
                      <TableHeader>Rating</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {suppliers.map(s => (
                      <TableRow key={s.supplier_id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-[6px] bg-[#f1f3f5] flex items-center justify-center text-sm font-bold text-[#64748b]">
                              {(s.company_name ?? '?')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-sm text-[#0f172a]">{s.company_name ?? '—'}</div>
                              <div className="text-[10px] text-[#94a3b8] font-mono">{s.supplier_id ?? '—'}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-[#64748b] text-xs">
                            <MapPin size={10} />
                            {s.country ?? '—'}
                          </div>
                        </TableCell>
                        <TableCell className="text-[#64748b] text-xs">{s.contact ?? '—'}</TableCell>
                        <TableCell className="text-[#64748b] text-xs">
                          {s.lead_time_days != null ? `${s.lead_time_days} days` : '—'}
                        </TableCell>
                        <TableCell className="font-semibold text-sm text-[#0f172a]">{s.rating ?? '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />
              </>
            )}
          </Card>
        </div>

        <AIInsightCard title="AI Signals · Suppliers" insights={insights ?? []} />
      </div>

      {/* ── Suppliers Report Modal ─────────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Supplier Performance Report</span>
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
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">Supply Chain & Vendor Performance Summary</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Scope:</strong> Supplier Directory</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Suppliers</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">{total} partners</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Average Lead Time</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {Math.round(suppliers.reduce((acc, curr) => acc + Number(curr.lead_time_days ?? 0), 0) / (suppliers.length || 1))} days
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Average Partner Rating</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {(suppliers.reduce((acc, curr) => acc + Number(curr.rating ?? 0), 0) / (suppliers.length || 1)).toFixed(1)} / 5.0
                  </div>
                </div>
              </div>

              {/* Directory Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">Partner Performance Log</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Partner Name</th>
                      <th className="py-2">Partner ID</th>
                      <th className="py-2">Country</th>
                      <th className="py-2">Contact</th>
                      <th className="py-2 text-right">Lead Time</th>
                      <th className="py-2 text-right">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliers.map((s, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-2 font-medium">{s.company_name ?? '—'}</td>
                        <td className="py-2 font-mono text-gray-400">{s.supplier_id ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{s.country ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{s.contact ?? '—'}</td>
                        <td className="py-2 text-right text-[#64748b]">{s.lead_time_days != null ? `${s.lead_time_days} days` : '—'}</td>
                        <td className="py-2 text-right font-semibold text-emerald-600">{s.rating ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-center text-[10px] text-[#94a3b8] pt-6 border-t border-gray-100">
                WFX AI ERP Procurement Report · Confidential · Internal Corporate Use Only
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

      {/* ── Suppliers AI Network Modal ────────────────────────────────────── */}
      {showNetwork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">AI Supply Chain Risk Assessment</span>
              </div>
              <button onClick={() => setShowNetwork(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">Geographical Exposure & Lead-Time Analysis</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Automated supply chain risk mapping and vendor capacity modeling.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-red-100 bg-red-50/50 flex gap-3">
                  <Sparkles size={15} className="text-red-500 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-red-700">High Concentration Warning</span>
                    <p className="text-sm font-medium text-[#0f172a]">
                      Over **55%** of manufacturing capacity is concentrated within vendors located in **Bangladesh** and **India**. Standardize credit timelines and explore establishing backup options in alternative hubs to prevent logistical delays.
                    </p>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    Vendor Lead Time Alerts
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    <div className="p-3 flex justify-between items-center">
                      <span>Global Fabrics Ltd</span>
                      <span className="text-red-600 font-semibold">45 days lead time (Delayed)</span>
                    </div>
                    <div className="p-3 flex justify-between items-center">
                      <span>Sakura Button Co</span>
                      <span className="text-emerald-600 font-semibold">12 days lead time (Optimal)</span>
                    </div>
                    <div className="p-3 flex justify-between items-center">
                      <span>Nordic Trim KK</span>
                      <span className="text-[#d97706] font-semibold">28 days lead time (Average)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowNetwork(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Query Vendor Risk Models →
              </button>
              <button onClick={() => setShowNetwork(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
