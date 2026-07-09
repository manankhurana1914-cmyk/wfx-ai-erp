import { useState, useEffect } from 'react'
import { LayoutGrid, List, Sparkles, TrendingUp, Search, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table'
import { EmptyState } from '@/components/ui/States'
import { AIInsightCard } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { cn } from '@/utils'
import { useProducts, useProductSearch, useProductInsights } from '@/hooks/useApi'

const CATEGORIES = ['All', 'T-Shirt', 'Shirt', 'Polo', 'Jeans', 'Dress', 'Jacket', 'Hoodie', 'Shorts', 'Trousers', 'Skirt', 'Sweatshirt']
const DEMAND_VARIANT = { High: 'green', Medium: 'yellow', Low: 'default' }
const PAGE_SIZE = 12

function TrendScore({ score }) {
  const color = score >= 80 ? '#16a34a' : score >= 60 ? '#2563eb' : score >= 40 ? '#d97706' : '#dc2626'
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-12 h-1.5 bg-[#f1f3f5] rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-semibold tabular-nums" style={{ color }}>{score}</span>
    </div>
  )
}

function ProductCard({ p }) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-all duration-150 cursor-pointer group">
      {p.image_url ? (
        <div className="h-44 overflow-hidden bg-[#f8f9fa]">
          <img src={p.image_url} alt={p.style_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      ) : (
        <div className="h-44 bg-gradient-to-br from-[#eef2ff] to-[#e0e7ff] flex items-center justify-center">
          <Sparkles size={28} className="text-[#4f46e5] opacity-40" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="text-sm font-semibold text-[#0f172a] group-hover:text-[#4f46e5] transition-colors leading-tight">{p.style_name}</div>
          <Badge variant={DEMAND_VARIANT[p.ai_demand] ?? 'default'}>{p.ai_demand}</Badge>
        </div>
        <div className="text-[10px] text-[#94a3b8] font-mono mb-3">{p.style_number}</div>
        <div className="space-y-1 mb-3">
          <div className="flex justify-between text-xs"><span className="text-[#64748b]">Category</span><span className="text-[#0f172a] font-medium">{p.category}</span></div>
          <div className="flex justify-between text-xs"><span className="text-[#64748b]">Fabric</span><span className="text-[#0f172a]">{p.fabric}</span></div>
          <div className="flex justify-between text-xs"><span className="text-[#64748b]">Color</span><span className="text-[#0f172a]">{p.color}</span></div>
          <div className="flex justify-between text-xs"><span className="text-[#64748b]">Season</span><span className="text-[#0f172a]">{p.season}</span></div>
          <div className="flex justify-between text-xs"><span className="text-[#64748b]">Price</span><span className="font-semibold text-[#0f172a]">${(p.selling_price ?? 0).toLocaleString()}</span></div>
        </div>
        <div className="pt-2.5 border-t border-[#f3f4f6]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-[#94a3b8] flex items-center gap-1"><TrendingUp size={9} /> AI Trend Score</span>
          </div>
          <TrendScore score={p.trend_score ?? 50} />
        </div>
      </div>
    </Card>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
          <div className="h-44 shimmer" />
          <div className="p-4 space-y-2">
            <div className="h-3 w-3/4 rounded shimmer" />
            <div className="h-3 w-1/2 rounded shimmer" />
            <div className="h-3 w-full rounded shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ProductSearch() {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [mode, setMode] = useState('browse') // 'browse' | 'search'

  // Debounce search input
  useEffect(() => {
    if (!input.trim()) { setMode('browse'); setSearch(''); return }
    const t = setTimeout(() => { setSearch(input.trim()); setMode('search'); setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [input])

  const browseQuery = useProducts({ page, page_size: PAGE_SIZE, category: category !== 'All' ? category : '' })
  const searchQuery = useProductSearch(search)
  const { data: insights } = useProductInsights()

  const isSearchMode = mode === 'search' && search.length > 0
  const isLoading = isSearchMode ? searchQuery.isLoading : browseQuery.isLoading

  const searchProducts = Array.isArray(searchQuery.data) ? searchQuery.data : []
  const browseProducts = Array.isArray(browseQuery.data?.data) ? browseQuery.data.data : []
  const products = isSearchMode ? searchProducts : browseProducts

  const total = isSearchMode ? products.length : (browseQuery.data?.total ?? 0)
  const totalPages = isSearchMode ? 1 : (browseQuery.data?.total_pages ?? 1)

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Product Intelligence"
        subtitle={`${total} products · AI trend scoring active`}
        aiStatus
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3 space-y-4">
          {/* Search + filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative w-80">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none" />
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder='Search — e.g. "black cotton t-shirt", "nike", "denim"'
                className="h-9 w-full rounded-lg border border-[#e5e7eb] bg-[#fafafa] pl-9 pr-8 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/10 focus:bg-white transition-all"
              />
              {input && (
                <button onClick={() => { setInput(''); setSearch(''); setMode('browse') }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b]">
                  <X size={13} />
                </button>
              )}
            </div>

            {!isSearchMode && (
              <div className="flex gap-1.5 flex-wrap">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => { setCategory(c); setPage(1) }}
                    className={cn('text-xs px-3 py-1.5 rounded-full border transition-all',
                      category === c
                        ? 'bg-[#0f172a] text-white border-[#0f172a]'
                        : 'border-[#e5e7eb] text-[#64748b] hover:border-[#4f46e5]/40 hover:text-[#4f46e5]'
                    )}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            <div className="ml-auto flex items-center gap-1 border border-[#e5e7eb] rounded-[6px] p-0.5">
              {[{ icon: LayoutGrid, v: 'grid' }, { icon: List, v: 'list' }].map(({ icon: Icon, v }) => (
                <button key={v} onClick={() => setView(v)} className={cn('w-7 h-7 rounded flex items-center justify-center transition-colors', view === v ? 'bg-[#0f172a] text-white' : 'text-[#64748b] hover:bg-[#f1f3f5]')}>
                  <Icon size={13} />
                </button>
              ))}
            </div>
          </div>

          {isSearchMode && (
            <p className="text-xs text-[#64748b]">
              {isLoading ? 'Searching…' : `${products.length} result${products.length !== 1 ? 's' : ''} for "${search}"`}
            </p>
          )}

          {isLoading ? (
            <SkeletonGrid />
          ) : products.length === 0 ? (
            <EmptyState title="No products found" description={isSearchMode ? `No matches for "${search}". Try different keywords.` : 'Try adjusting your filters.'} />
          ) : view === 'grid' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map(p => <ProductCard key={p.style_number} p={p} />)}
              </div>
              {!isSearchMode && <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />}
            </>
          ) : (
            <Card>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>SKU</TableHeader>
                    <TableHeader>Product Name</TableHeader>
                    <TableHeader>Category</TableHeader>
                    <TableHeader>Fabric</TableHeader>
                    <TableHeader>Color</TableHeader>
                    <TableHeader>Season</TableHeader>
                    <TableHeader>Brand</TableHeader>
                    <TableHeader>Price</TableHeader>
                    <TableHeader>Trend</TableHeader>
                    <TableHeader>Demand</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map(p => (
                    <TableRow key={p.style_number}>
                      <TableCell><span className="font-mono text-xs text-[#4f46e5]">{p.style_number}</span></TableCell>
                      <TableCell><span className="font-semibold text-sm">{p.style_name}</span></TableCell>
                      <TableCell className="text-[#64748b]">{p.category}</TableCell>
                      <TableCell className="text-[#64748b] text-xs">{p.fabric}</TableCell>
                      <TableCell className="text-[#64748b] text-xs">{p.color}</TableCell>
                      <TableCell className="text-[#64748b] text-xs">{p.season}</TableCell>
                      <TableCell className="text-[#64748b] text-xs">{p.brand}</TableCell>
                      <TableCell className="font-semibold">${(p.selling_price ?? 0).toLocaleString()}</TableCell>
                      <TableCell><TrendScore score={p.trend_score ?? 50} /></TableCell>
                      <TableCell><Badge variant={DEMAND_VARIANT[p.ai_demand] ?? 'default'}>{p.ai_demand}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {!isSearchMode && <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPage={setPage} />}
            </Card>
          )}
        </div>

        <AIInsightCard title="AI Signals · Products" insights={Array.isArray(insights) ? insights : []} />
      </div>
    </div>
  )
}
