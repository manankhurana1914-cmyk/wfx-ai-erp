import { useState, useCallback } from 'react'
import { Upload, Image as ImageIcon, Sparkles, X, ScanSearch, Brain, Layers, ArrowRight, AlertCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { AIInlineTag } from '@/components/ui/AIInsightCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { cn } from '@/utils'
import { useImageSearch } from '@/hooks/useApi'

const AI_PIPELINE = [
  { label: 'Feature Extraction', icon: Layers, desc: 'CLIP vision embedding' },
  { label: 'Semantic Matching', icon: Brain, desc: 'Cosine similarity search' },
  { label: 'Catalog Ranking', icon: ScanSearch, desc: 'Top-K re-ranking' },
]

const DEMAND_VARIANT = { High: 'green', Medium: 'yellow', Low: 'default' }

function SimilarityBar({ value }) {
  const color = value >= 85 ? '#16a34a' : value >= 70 ? '#2563eb' : '#d97706'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#f1f3f5] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-semibold tabular-nums w-10 text-right" style={{ color }}>{value}%</span>
    </div>
  )
}

export default function ImageSearch() {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [activeStep, setActiveStep] = useState(-1)
  const [hasSearched, setHasSearched] = useState(false)

  const { mutate, data: rawResults, isPending: searching, isError, error, reset } = useImageSearch()
  const results = Array.isArray(rawResults) ? rawResults : []

  const handleFile = useCallback(async (file) => {
    if (!file?.type.startsWith('image/')) return
    if (file.size > 10 * 1024 * 1024) { alert('Image must be under 10MB'); return }

    const url = URL.createObjectURL(file)
    setPreview(url)
    reset()

    // Animate pipeline steps while uploading
    setActiveStep(0)
    const t1 = setTimeout(() => setActiveStep(1), 800)
    const t2 = setTimeout(() => setActiveStep(2), 1600)

    setHasSearched(true)
    mutate(file, {
      onSuccess: () => setActiveStep(-1),
      onError: () => setActiveStep(-1),
    })

    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [mutate, reset])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [handleFile])

  const handleReset = () => {
    setPreview(null)
    setActiveStep(-1)
    setHasSearched(false)
    reset()
  }

  const isDone = results.length > 0 && !searching

  return (
    <div className="space-y-6 stagger">
      <PageHeader
        title="Visual AI Search"
        subtitle="Upload any garment image — CLIP vision AI finds visually similar products across your entire catalog"
        aiStatus
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Upload + Pipeline */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ImageIcon size={14} className="text-[#4f46e5]" />
                <CardTitle>Upload Garment Image</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!preview ? (
                <label
                  onDragOver={e => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  className={cn(
                    'flex flex-col items-center justify-center h-52 rounded-[8px] border-2 border-dashed cursor-pointer transition-all duration-200',
                    dragging ? 'border-[#4f46e5] bg-[#eef2ff] scale-[1.01]' : 'border-[#e5e7eb] hover:border-[#4f46e5] hover:bg-[#f8f9fa]'
                  )}
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#eef2ff] to-[#e0e7ff] flex items-center justify-center mb-3">
                    <Upload size={22} className="text-[#4f46e5]" />
                  </div>
                  <p className="text-sm font-semibold text-[#0f172a]">Drop image here</p>
                  <p className="text-xs text-[#94a3b8] mt-1">or click to browse</p>
                  <p className="text-[10px] text-[#94a3b8] mt-3 px-4 text-center">PNG, JPG, WEBP · Max 10MB · Works best with clear product shots</p>
                  <input type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
                </label>
              ) : (
                <div className="relative">
                  <img src={preview} alt="Uploaded" className="w-full h-52 object-cover rounded-[8px] border border-[#e5e7eb]" />
                  <button onClick={handleReset} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white border border-[#e5e7eb] flex items-center justify-center shadow-sm hover:bg-[#f8f9fa] transition-colors">
                    <X size={13} className="text-[#64748b]" />
                  </button>
                  {searching && (
                    <div className="absolute inset-0 bg-white/60 rounded-[8px] flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full border-2 border-[#4f46e5] border-t-transparent animate-spin" />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Pipeline */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain size={14} className="text-[#7c3aed]" />
                <CardTitle>AI Processing Pipeline</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {AI_PIPELINE.map((step, i) => {
                const Icon = step.icon
                const isActive = activeStep === i
                const done = isDone
                return (
                  <div key={step.label} className={cn(
                    'flex items-center gap-3 p-2.5 rounded-[6px] transition-all duration-300',
                    isActive ? 'bg-[#eef2ff] border border-[#c7d2fe]' : done ? 'bg-[#f0fdf4]' : 'bg-[#f8f9fa]'
                  )}>
                    <div className={cn('w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0', isActive ? 'bg-[#4f46e5]' : done ? 'bg-[#16a34a]' : 'bg-[#e5e7eb]')}>
                      <Icon size={13} className={isActive || done ? 'text-white' : 'text-[#94a3b8]'} />
                    </div>
                    <div className="flex-1">
                      <div className={cn('text-xs font-semibold', isActive ? 'text-[#4f46e5]' : done ? 'text-[#16a34a]' : 'text-[#64748b]')}>{step.label}</div>
                      <div className="text-[10px] text-[#94a3b8]">{step.desc}</div>
                    </div>
                    {isActive && <div className="w-3 h-3 rounded-full border-2 border-[#4f46e5] border-t-transparent animate-spin" />}
                    {done && <span className="text-[10px] text-[#16a34a] font-medium">✓</span>}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScanSearch size={14} className="text-[#4f46e5]" />
                  <CardTitle>
                    {results?.length > 0 ? `${results.length} Visually Similar Products` : 'Search Results'}
                  </CardTitle>
                </div>
                {results?.length > 0 && <AIInlineTag confidence={results[0].similarity} label="CLIP AI" />}
              </div>
            </CardHeader>
            <CardContent>
              {/* Empty state */}
              {(!results || results.length === 0) && !searching && !isError && (
                hasSearched ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fff1f2] to-[#fee2e2] flex items-center justify-center mb-4">
                      <AlertCircle size={24} className="text-[#dc2626]" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#0f172a] mb-1">No matches found</h3>
                    <p className="text-sm text-[#64748b] max-w-xs">We couldn't find any visually similar products for that image. Try a different photo or adjust the lighting/angle.</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#eef2ff] to-[#e0e7ff] flex items-center justify-center mb-4">
                      <Sparkles size={24} className="text-[#4f46e5]" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#0f172a] mb-1">Visual AI Ready</h3>
                    <p className="text-sm text-[#64748b] max-w-xs">Upload a garment photo and CLIP AI will instantly find matching products from your 1,000-item catalog using computer vision.</p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#94a3b8]">
                      <span className="px-2 py-1 rounded-full bg-[#f1f3f5]">Style matching</span>
                      <span className="px-2 py-1 rounded-full bg-[#f1f3f5]">Color analysis</span>
                      <span className="px-2 py-1 rounded-full bg-[#f1f3f5]">Fabric detection</span>
                    </div>
                  </div>
                )
              )}

              {/* Loading */}
              {searching && (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-3.5 rounded-[8px] border border-[#f3f4f6]">
                      <div className="w-16 h-16 rounded-[8px] shimmer shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-1/2 rounded shimmer" />
                        <div className="h-3 w-1/3 rounded shimmer" />
                        <div className="h-2 w-full rounded shimmer" />
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-center text-[#94a3b8] pt-2">Scanning 1,000 products with CLIP vision AI…</p>
                </div>
              )}

              {/* Error */}
              {isError && (
                <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
                  <AlertCircle size={32} className="text-[#dc2626]" />
                  <p className="text-sm font-medium text-[#dc2626]">Search failed</p>
                  <p className="text-xs text-[#94a3b8] max-w-xs">{error?.message ?? 'Could not process the image. Please try again.'}</p>
                </div>
              )}

              {/* Results */}
              {results?.length > 0 && !searching && (
                <div className="space-y-3">
                  {results.map((r, i) => (
                    <div key={r.style_number} className="flex items-start gap-4 p-3.5 rounded-[8px] border border-[#f3f4f6] hover:border-[#e5e7eb] hover:bg-[#f8f9fa] cursor-pointer transition-all duration-150 group">
                      {r.image_url ? (
                        <img src={r.image_url} alt={r.style_name} className="w-16 h-16 rounded-[8px] object-cover shrink-0 border border-[#e5e7eb]" />
                      ) : (
                        <div className="w-16 h-16 rounded-[8px] bg-[#eef2ff] flex items-center justify-center shrink-0">
                          <Sparkles size={18} className="text-[#4f46e5]" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-sm font-semibold text-[#0f172a] group-hover:text-[#4f46e5] transition-colors">{r.style_name}</span>
                          {i === 0 && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#f0fdf4] text-[#16a34a] font-semibold">Best match</span>}
                          <Badge variant={DEMAND_VARIANT[r.ai_demand] ?? 'default'}>{r.ai_demand ?? 'Medium'}</Badge>
                        </div>
                        <div className="text-xs text-[#94a3b8] font-mono mb-1">{r.style_number} · {r.category} · {r.season}</div>
                        <div className="text-[11px] text-[#64748b] mb-2 italic">{r.match_reason}</div>
                        <SimilarityBar value={r.similarity} />
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-semibold text-[#0f172a]">${(r.selling_price ?? 0).toLocaleString()}</div>
                        <div className="text-[10px] text-[#94a3b8] mt-0.5">per unit</div>
                        <button className="mt-1.5 text-[10px] text-[#4f46e5] hover:underline flex items-center gap-0.5 ml-auto">
                          View <ArrowRight size={9} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
