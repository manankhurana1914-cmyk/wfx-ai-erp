import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onPage: (p: number) => void
}

export function Pagination({ page, totalPages, total, pageSize, onPage }: PaginationProps) {
  if (totalPages <= 1) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-[#f3f4f6]">
      <span className="text-xs text-[#94a3b8]">{from}–{to} of {total}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPage(page - 1)} disabled={page === 1}
          className="w-7 h-7 rounded flex items-center justify-center text-[#64748b] hover:bg-[#f1f3f5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = totalPages <= 5 ? i + 1 : page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i
          return (
            <button key={p} onClick={() => onPage(p)}
              className={cn('w-7 h-7 rounded text-xs font-medium transition-colors',
                p === page ? 'bg-[#4f46e5] text-white' : 'text-[#64748b] hover:bg-[#f1f3f5]')}>
              {p}
            </button>
          )
        })}
        <button
          onClick={() => onPage(page + 1)} disabled={page === totalPages}
          className="w-7 h-7 rounded flex items-center justify-center text-[#64748b] hover:bg-[#f1f3f5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
