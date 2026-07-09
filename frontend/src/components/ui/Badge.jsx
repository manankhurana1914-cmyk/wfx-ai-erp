import { cn } from '@/utils'

const variants = {
  default: 'bg-[#f1f3f5] text-[#64748b]',
  blue: 'bg-[#eff6ff] text-[#2563eb]',
  green: 'bg-[#f0fdf4] text-[#16a34a]',
  yellow: 'bg-[#fffbeb] text-[#d97706]',
  red: 'bg-[#fef2f2] text-[#dc2626]',
  purple: 'bg-[#faf5ff] text-[#7c3aed]',
}

export function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
