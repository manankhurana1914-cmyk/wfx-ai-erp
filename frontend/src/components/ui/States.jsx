import { Inbox, AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export function EmptyState({ title = 'No data found', description, action, actionLabel = 'Add new' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-[#f1f3f5] flex items-center justify-center mb-4">
        <Inbox size={20} className="text-[#94a3b8]" />
      </div>
      <h3 className="text-sm font-semibold text-[#0f172a] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#64748b] max-w-xs mb-4">{description}</p>}
      {action && <Button variant="secondary" size="sm" onClick={action}>{actionLabel}</Button>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-[#fef2f2] flex items-center justify-center mb-4">
        <AlertCircle size={20} className="text-[#dc2626]" />
      </div>
      <h3 className="text-sm font-semibold text-[#0f172a] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#64748b] max-w-xs mb-4">{description}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw size={13} /> Try again
        </Button>
      )}
    </div>
  )
}
