import { cn } from '@/utils'

export function Table({ className, children }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full text-sm', className)}>{children}</table>
    </div>
  )
}

export function TableHead({ children }) {
  return <thead className="border-b border-[#e5e7eb]">{children}</thead>
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-[#f3f4f6]">{children}</tbody>
}

export function TableRow({ className, children, onClick }) {
  return (
    <tr
      className={cn('transition-colors duration-100', onClick ? 'cursor-pointer hover:bg-[#f8f9fa]' : 'hover:bg-[#f8f9fa]/50', className)}
      onClick={onClick}
    >
      {children}
    </tr>
  )
}

export function TableHeader({ className, children }) {
  return (
    <th className={cn('px-4 py-3 text-left text-xs font-medium text-[#64748b] uppercase tracking-wide whitespace-nowrap', className)}>
      {children}
    </th>
  )
}

export function TableCell({ className, children }) {
  return <td className={cn('px-4 py-3 text-[#0f172a]', className)}>{children}</td>
}
