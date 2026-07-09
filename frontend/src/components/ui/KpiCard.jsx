import { cn } from '@/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export function KpiCard({ title, value, change, changeLabel, icon: Icon, trend = 'neutral', className }) {
  const trendConfig = {
    up: { color: 'text-[#16a34a]', bg: 'bg-[#f0fdf4]', Icon: TrendingUp },
    down: { color: 'text-[#dc2626]', bg: 'bg-[#fef2f2]', Icon: TrendingDown },
    neutral: { color: 'text-[#64748b]', bg: 'bg-[#f1f3f5]', Icon: Minus },
  }
  const t = trendConfig[trend]

  return (
    <div className={cn('bg-white border border-[#e5e7eb] rounded-[8px] p-5 shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]', className)}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-[#64748b] uppercase tracking-wide">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-[6px] bg-[#eff6ff] flex items-center justify-center">
            <Icon size={15} className="text-[#2563eb]" />
          </div>
        )}
      </div>
      <div className="text-2xl font-semibold text-[#0f172a] tracking-tight mb-2">{value}</div>
      {change !== undefined && (
        <div className={cn('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full', t.color, t.bg)}>
          <t.Icon size={11} />
          <span>{change}</span>
          {changeLabel && <span className="text-[#94a3b8] font-normal ml-0.5">{changeLabel}</span>}
        </div>
      )}
    </div>
  )
}
