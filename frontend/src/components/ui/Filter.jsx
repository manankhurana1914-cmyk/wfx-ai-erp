import { Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/utils'
import { Button } from './Button'

export function SearchBar({ value, onChange, placeholder = 'Search…', className }) {
  return (
    <div className={cn('relative', className)}>
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-[6px] border border-[#e5e7eb] bg-white pl-9 pr-8 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/10 transition-colors"
      />
      {value && (
        <button onClick={() => onChange('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b]">
          <X size={13} />
        </button>
      )}
    </div>
  )
}

export function FilterBar({ children, className }) {
  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      <SlidersHorizontal size={14} className="text-[#94a3b8]" />
      {children}
    </div>
  )
}

export function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-7 px-3 rounded-full text-xs font-medium border transition-colors',
        active
          ? 'bg-[#2563eb] text-white border-[#2563eb]'
          : 'bg-white text-[#64748b] border-[#e5e7eb] hover:border-[#2563eb] hover:text-[#2563eb]'
      )}
    >
      {label}
    </button>
  )
}
