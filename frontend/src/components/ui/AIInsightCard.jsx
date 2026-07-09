import { useState } from 'react'
import { Sparkles, ChevronDown, ChevronUp, Zap, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react'
import { cn } from '@/utils'

const INTENT_CONFIG = {
  insight: { icon: Lightbulb, color: 'text-[#7c3aed]', bg: 'bg-[#faf5ff]', border: 'border-[#e9d5ff]', dot: 'bg-[#7c3aed]' },
  opportunity: { icon: TrendingUp, color: 'text-[#2563eb]', bg: 'bg-[#eff6ff]', border: 'border-[#bfdbfe]', dot: 'bg-[#2563eb]' },
  warning: { icon: AlertTriangle, color: 'text-[#d97706]', bg: 'bg-[#fffbeb]', border: 'border-[#fde68a]', dot: 'bg-[#d97706]' },
  action: { icon: Zap, color: 'text-[#16a34a]', bg: 'bg-[#f0fdf4]', border: 'border-[#bbf7d0]', dot: 'bg-[#16a34a]' },
}

function ConfidenceBar({ value }) {
  const color = value >= 90 ? '#16a34a' : value >= 75 ? '#2563eb' : '#d97706'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 bg-[#f1f3f5] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <span className="text-[10px] font-medium tabular-nums" style={{ color }}>{value}%</span>
    </div>
  )
}

export function AIInsightCard({ title = 'AI Insights', insights = [], className }) {
  const [expanded, setExpanded] = useState(true)
  const safeInsights = Array.isArray(insights) ? insights : []

  return (
    <div className={cn('rounded-[10px] border overflow-hidden', 'bg-gradient-to-br from-[#0f172a] to-[#1e1b4b]', 'border-[#312e81]/40', className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 group"
      >
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded flex items-center justify-center bg-[#4f46e5]/30">
            <Sparkles size={11} className="text-[#a5b4fc]" />
          </div>
          <span className="text-xs font-semibold text-white tracking-wide">{title}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#4f46e5]/30 text-[#a5b4fc] font-medium">
            {safeInsights.length} signal{safeInsights.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="text-[#6366f1] group-hover:text-[#a5b4fc] transition-colors">
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </div>
      </button>

      {/* Body */}
      {expanded && (
        <div className="px-4 pb-4 space-y-2.5">
          {safeInsights.map((insight, i) => {
            const cfg = INTENT_CONFIG[insight.intent ?? 'insight'] ?? INTENT_CONFIG.insight
            const Icon = cfg.icon
            return (
              <div key={i} className="rounded-[8px] bg-white/5 border border-white/8 p-3 space-y-2">
                <div className="flex items-start gap-2.5">
                  <div className={cn('w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5', cfg.bg)}>
                    <Icon size={11} className={cfg.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#e2e8f0] leading-relaxed">{insight.text}</p>
                    {insight.action && (
                      <button className="mt-1.5 text-[10px] font-medium text-[#818cf8] hover:text-[#a5b4fc] transition-colors flex items-center gap-1">
                        <Zap size={9} /> {insight.action}
                      </button>
                    )}
                  </div>
                </div>
                {insight.confidence !== undefined && (
                  <div className="pl-7">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-[#64748b]">AI confidence</span>
                    </div>
                    <ConfidenceBar value={insight.confidence} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function AIInlineTag({ confidence, label = 'AI', className }) {
  const color = confidence >= 90 ? '#16a34a' : confidence >= 75 ? '#2563eb' : '#d97706'
  return (
    <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full border', className)}
      style={{ color, borderColor: color + '40', backgroundColor: color + '12' }}>
      <Sparkles size={8} />
      {label}{confidence !== undefined && ` · ${confidence}%`}
    </span>
  )
}
