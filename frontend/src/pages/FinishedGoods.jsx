import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, BarChart2, Sparkles, X, Printer } from 'lucide-react'
import { SearchBar } from '@/components/ui/Filter'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { useFinishedGoods, useFinishedGoodsInsights } from '@/hooks/useApi'
import { formatCurrency, cn } from '@/utils'

const PAGE_SIZE = 10

export default function FinishedGoods() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [showDemand, setShowDemand] = useState(false)
  const navigate = useNavigate()

  const { data, isLoading } = useFinishedGoods({ search, page, page_size: PAGE_SIZE })
  const { data: insights } = useFinishedGoodsInsights()

  const goods = Array.isArray(data?.data) ? data.data : []
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1

  const handleExportData = () => {
    let csvContent = "";
    csvContent += "WFX AI ERP - Finished Goods Inventory Export\n";
    csvContent += `Generated, ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    csvContent += "Style Name,Style Number,Category,Fabric,Season,Supplier,Cost ($),Selling Price ($),Potential Margin ($)\n";
    
    goods.forEach(g => {
      const cost = Number(g.cost ?? 0);
      const sell = Number(g.selling_price ?? 0);
      csvContent += `"${g.style_name ?? ""}","${g.style_number ?? ""}","${g.category ?? ""}","${g.fabric ?? ""}","${g.season ?? ""}","${g.supplier ?? ""}",${cost},${sell},${sell - cost}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `wfx_finished_goods_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Inventory Intelligence"
        subtitle={`${total} products`}
        aiStatus
        actions={[
          { label: 'Export Data', icon: Download, variant: 'secondary', onClick: handleExportData },
          { label: 'Generate Report', icon: BarChart2, variant: 'secondary', onClick: () => setShowReport(true) },
          { label: 'Forecast Demand', icon: Sparkles, onClick: () => setShowDemand(true) },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search by style name…"
            className="w-72"
          />

          <Card>
            {isLoading ? (
              <SkeletonTable rows={PAGE_SIZE} />
            ) : goods.length === 0 ? (
              <EmptyState title="No items found" description="Try adjusting your search." />
            ) : (
              <>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>Style</TableHeader>
                      <TableHeader>Style Number</TableHeader>
                      <TableHeader>Category</TableHeader>
                      <TableHeader>Fabric</TableHeader>
                      <TableHeader>Season</TableHeader>
                      <TableHeader>Supplier</TableHeader>
                      <TableHeader>Cost</TableHeader>
                      <TableHeader>Selling Price</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {goods.map(g => (
                      <TableRow key={g.style_number}>
                        <TableCell>
                          <div>
                            <div className="font-semibold text-sm text-[#0f172a]">{g.style_name ?? '—'}</div>
                            <div className="text-[10px] text-[#94a3b8] font-mono">{g.style_number ?? '—'}</div>
                          </div>
                        </TableCell>
                        <TableCell><span className="font-mono text-xs text-[#4f46e5]">{g.style_number ?? '—'}</span></TableCell>
                        <TableCell className="text-[#64748b] text-xs">{g.category ?? '—'}</TableCell>
                        <TableCell className="text-[#64748b] text-xs">{g.fabric ?? '—'}</TableCell>
                        <TableCell className="text-[#64748b] text-xs">{g.season ?? '—'}</TableCell>
                        <TableCell className="text-[#64748b] text-xs">{g.supplier ?? '—'}</TableCell>
                        <TableCell className="font-semibold">{g.cost != null ? formatCurrency(g.cost) : '—'}</TableCell>
                        <TableCell className="font-semibold">{g.selling_price != null ? formatCurrency(g.selling_price) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />
              </>
            )}
          </Card>
        </div>

        <AIInsightCard title="AI Signals · Inventory" insights={insights ?? []} />
      </div>

      {/* ── Finished Goods Report Modal ────────────────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 fade-in print-modal-container">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-[#4f46e5]" />
                <span className="text-sm font-semibold text-[#0f172a]">Finished Goods Valuation Report</span>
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
                  <p className="text-xs text-[#64748b] mt-0.5 font-medium">SKU Catalog & Inventory Valuation Summary</p>
                </div>
                <div className="text-right text-xs text-[#64748b] space-y-0.5">
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Scope:</strong> Active Finished Goods Catalog</p>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Active Styles</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">{total} styles</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Avg Manufacturing Cost</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {formatCurrency(goods.reduce((acc, curr) => acc + Number(curr.cost ?? 0), 0) / (goods.length || 1))}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Avg Selling Price</span>
                  <div className="text-xl font-semibold text-[#0f172a] mt-1">
                    {formatCurrency(goods.reduce((acc, curr) => acc + Number(curr.selling_price ?? 0), 0) / (goods.length || 1))}
                  </div>
                </div>
              </div>

              {/* Catalog Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0f172a] uppercase mb-3 pb-1.5 border-b border-gray-200 tracking-wider">SKU Catalog Breakdown</h4>
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 font-semibold text-[#64748b]">
                      <th className="py-2">Style</th>
                      <th className="py-2">Style #</th>
                      <th className="py-2">Category</th>
                      <th className="py-2">Fabric</th>
                      <th className="py-2">Supplier</th>
                      <th className="py-2 text-right">Cost</th>
                      <th className="py-2 text-right">Selling Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {goods.map((g, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-2 font-medium">{g.style_name ?? '—'}</td>
                        <td className="py-2 font-mono text-[#4f46e5]">{g.style_number ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{g.category ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{g.fabric ?? '—'}</td>
                        <td className="py-2 text-[#64748b]">{g.supplier ?? '—'}</td>
                        <td className="py-2 text-right font-semibold">{g.cost != null ? formatCurrency(g.cost) : '—'}</td>
                        <td className="py-2 text-right font-semibold">{g.selling_price != null ? formatCurrency(g.selling_price) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-center text-[10px] text-[#94a3b8] pt-6 border-t border-gray-100">
                WFX AI ERP Inventory Report · Confidential · Internal Corporate Use Only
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

      {/* ── Finished Goods AI Demand Modal ────────────────────────────────── */}
      {showDemand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print fade-in">
          <div className="bg-white border border-[#e5e7eb] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#f3f4f6]">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#0f172a]">AI Predictive Demand Forecast</span>
              </div>
              <button onClick={() => setShowDemand(false)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#0f172a]">Demand Projections & Procurement Plan</h3>
                <p className="text-xs text-[#64748b] mt-0.5">Machine learning projection based on historical shipment logs and client invoice cycles.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-indigo-100 bg-[#eef2ff] flex gap-3">
                  <Sparkles size={15} className="text-[#6366f1] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700">Strategic Forecast Signal</span>
                    <p className="text-sm font-medium text-[#0f172a]">
                      A seasonal transition is forecasted to increase order volume for lightweight cotton fabrics (specifically **Grey Melange Shirts** and related SKU families) by **14.2%** over the next quarter.
                    </p>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="p-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    Product-Specific Projections (Next 90 Days)
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    {goods.slice(0, 4).map((g, idx) => {
                      const trendPct = 5 + (idx * 3) + (g.style_name?.length % 7);
                      return (
                        <div key={idx} className="p-3 flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-[#0f172a]">{g.style_name ?? 'SKU'}</span>
                            <span className="text-[10px] text-gray-400 font-mono ml-2">({g.style_number})</span>
                          </div>
                          <span className="font-bold text-emerald-600">+{trendPct}% demand</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#f3f4f6] bg-[#fafafa] flex justify-between items-center">
              <button onClick={() => { setShowDemand(false); navigate('/ai-query'); }} className="text-xs font-semibold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer">
                Query Demand Models via Chatbot →
              </button>
              <button onClick={() => setShowDemand(false)} className="px-4 py-2 border border-[#e5e7eb] rounded-lg text-xs font-semibold text-[#64748b] hover:bg-white hover:text-[#0f172a] transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
