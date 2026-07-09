import { Sparkles, Download, BarChart2, RefreshCw } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/utils'

export function PageHeader({ title, subtitle, actions = [], aiStatus, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <div className="flex items-center gap-2.5 mb-0.5">
          <h1 className="text-[22px] font-semibold text-[#0f172a] tracking-tight leading-none">{title}</h1>
          {aiStatus && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] animate-pulse" />
              AI Active
            </span>
          )}
        </div>
        {subtitle && <p className="text-sm text-[#64748b] mt-1">{subtitle}</p>}
      </div>
      {actions.length > 0 && (
        <div className="flex items-center gap-2 shrink-0">
          {actions.map((action, i) => (
            <Button key={i} variant={action.variant ?? (i === actions.length - 1 ? 'primary' : 'secondary')} size="sm" onClick={action.onClick}>
              {action.icon && <action.icon size={13} />}
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
