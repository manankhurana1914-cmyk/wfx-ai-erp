import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, ChevronDown, Settings, LogOut, User, Sparkles, Zap, AlertTriangle, CheckCircle } from 'lucide-react'
import { cn } from '@/utils'

const NOTIFICATIONS = [
  { id: 1, title: 'AI detected shipment risk', desc: 'Texport Industries — 72h delay predicted with 89% confidence', time: '2m ago', unread: true, type: 'ai' },
  { id: 2, title: 'Revenue anomaly flagged', desc: 'Q2 margin 3.2% below forecast — AI recommends review', time: '18m ago', unread: true, type: 'ai' },
  { id: 3, title: 'PO-4521 status update', desc: 'Zara International order moved to In Production', time: '1h ago', unread: true, type: 'info' },
  { id: 4, title: 'Invoice INV-2024-0898 overdue', desc: 'Gap Inc. — $64,000 payment 12 days past due', time: '3h ago', unread: false, type: 'warning' },
]

const NOTIF_ICONS = {
  ai: { icon: Sparkles, color: 'text-[#7c3aed]', bg: 'bg-[#faf5ff]' },
  info: { icon: CheckCircle, color: 'text-[#2563eb]', bg: 'bg-[#eff6ff]' },
  warning: { icon: AlertTriangle, color: 'text-[#d97706]', bg: 'bg-[#fffbeb]' },
}

function NotificationPanel() {
  const unread = NOTIFICATIONS.filter(n => n.unread).length
  return (
    <div className="absolute right-0 top-full mt-2 w-[340px] bg-white border border-[#e5e7eb] rounded-[10px] shadow-[0_20px_25px_-5px_rgb(0_0_0/0.08),0_8px_10px_-6px_rgb(0_0_0/0.04)] z-50 fade-in overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#f3f4f6]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#0f172a]">Notifications</span>
          {unread > 0 && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#2563eb] text-white">{unread}</span>
          )}
        </div>
        <button className="text-xs text-[#2563eb] hover:underline font-medium">Mark all read</button>
      </div>
      <div className="divide-y divide-[#f8f9fa] max-h-80 overflow-y-auto">
        {NOTIFICATIONS.map(n => {
          const cfg = NOTIF_ICONS[n.type]
          const Icon = cfg.icon
          return (
            <div key={n.id} className={cn('px-4 py-3 hover:bg-[#f8f9fa] cursor-pointer transition-colors', n.unread && 'bg-[#fafbff]')}>
              <div className="flex items-start gap-3">
                <div className={cn('w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 mt-0.5', cfg.bg)}>
                  <Icon size={13} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13px] font-medium text-[#0f172a] leading-snug">{n.title}</div>
                    {n.unread && <div className="w-1.5 h-1.5 rounded-full bg-[#2563eb] shrink-0 mt-1.5" />}
                  </div>
                  <div className="text-xs text-[#64748b] mt-0.5 leading-relaxed">{n.desc}</div>
                  <div className="text-[10px] text-[#94a3b8] mt-1">{n.time}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="px-4 py-2.5 border-t border-[#f3f4f6] bg-[#f8f9fa]">
        <button className="text-xs text-[#64748b] hover:text-[#2563eb] transition-colors font-medium">View all notifications →</button>
      </div>
    </div>
  )
}

function UserMenu() {
  return (
    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#e5e7eb] rounded-[10px] shadow-[0_20px_25px_-5px_rgb(0_0_0/0.08)] z-50 fade-in py-1 overflow-hidden">
      <div className="px-3 py-3 border-b border-[#f3f4f6] mb-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] flex items-center justify-center text-white text-sm font-semibold">M</div>
          <div>
            <div className="text-sm font-semibold text-[#0f172a]">Manan Khurana</div>
            <div className="text-xs text-[#64748b]">manan@wfx.com</div>
          </div>
        </div>
      </div>
      {[{ icon: User, label: 'Profile' }, { icon: Settings, label: 'Settings' }].map(({ icon: Icon, label }) => (
        <button key={label} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#0f172a] hover:bg-[#f8f9fa] transition-colors">
          <Icon size={14} className="text-[#64748b]" />{label}
        </button>
      ))}
      <div className="border-t border-[#f3f4f6] mt-1 pt-1">
        <button className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#dc2626] hover:bg-[#fef2f2] transition-colors">
          <LogOut size={14} />Sign out
        </button>
      </div>
    </div>
  )
}

export function TopBar({ sidebarWidth }) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [search, setSearch] = useState('')
  const notifRef = useRef(null)
  const userRef = useRef(null)
  const navigate = useNavigate()
  const unreadCount = NOTIFICATIONS.filter(n => n.unread).length

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate('/ai-query', { state: { query: search.trim() } })
      setSearch('')
    }
  }

  useEffect(() => {
    function handler(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header
      className="fixed top-0 right-0 h-14 bg-white/95 backdrop-blur-sm border-b border-[#e5e7eb] flex items-center px-5 gap-3 z-30 transition-all duration-200"
      style={{ left: sidebarWidth }}
    >
      {/* AI Command Search */}
      <div className="relative flex-1 max-w-md">
        <Sparkles size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6366f1] pointer-events-none" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AI anything about your data…"
          className="h-8 w-full rounded-[7px] border border-[#e5e7eb] bg-[#f8f9fa] pl-9 pr-16 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#6366f1] focus:bg-white focus:ring-2 focus:ring-[#6366f1]/10 transition-all"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <kbd className="hidden sm:inline-flex items-center text-[10px] text-[#94a3b8] font-mono bg-[#f1f3f5] border border-[#e5e7eb] rounded px-1 py-0.5">⌘K</kbd>
        </div>
      </div>

      <div className="flex items-center gap-1 ml-auto">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setNotifOpen(v => !v); setUserOpen(false) }}
            className="relative w-8 h-8 rounded-[7px] flex items-center justify-center text-[#64748b] hover:bg-[#f1f3f5] hover:text-[#0f172a] transition-colors"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6366f1] border-2 border-white" />
            )}
          </button>
          {notifOpen && <NotificationPanel />}
        </div>

        <div className="w-px h-5 bg-[#e5e7eb] mx-1" />

        {/* User */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => { setUserOpen(v => !v); setNotifOpen(false) }}
            className="flex items-center gap-2 h-8 px-2 rounded-[7px] hover:bg-[#f1f3f5] transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] flex items-center justify-center text-white text-xs font-semibold">M</div>
            <span className="text-[13px] font-medium text-[#0f172a] hidden sm:block">Manan</span>
            <ChevronDown size={12} className="text-[#94a3b8]" />
          </button>
          {userOpen && <UserMenu />}
        </div>
      </div>
    </header>
  )
}
