import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Sparkles, Search, Image, Package, Factory,
  Users, ShoppingCart, FileText, Settings, ChevronLeft, ChevronRight, Zap, Brain
} from 'lucide-react'
import { cn } from '@/utils'

const NAV_GROUPS = [
  {
    label: 'Intelligence',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
      { label: 'AI Query', icon: Sparkles, to: '/ai-query', ai: true },
      { label: 'Product Search', icon: Search, to: '/product-search', ai: true },
      { label: 'Image Search', icon: Image, to: '/image-search', ai: true },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Finished Goods', icon: Package, to: '/finished-goods' },
      { label: 'Suppliers', icon: Factory, to: '/suppliers' },
      { label: 'Buyers', icon: Users, to: '/buyers' },
      { label: 'Sales Orders', icon: ShoppingCart, to: '/orders' },
      { label: 'Invoices', icon: FileText, to: '/invoices' },
    ],
  },
]

function NavItem({ label, icon: Icon, to, ai, collapsed }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'flex items-center h-8 mx-2 rounded-[6px] transition-all duration-100 group relative',
          collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
          isActive
            ? 'bg-[#1e3a5f] text-white'
            : 'text-[#94a3b8] hover:bg-[#1e293b] hover:text-[#e2e8f0]'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#6366f1] rounded-r-full" />}
          <Icon size={14} className="shrink-0" />
          {!collapsed && (
            <span className="text-[13px] font-medium truncate flex-1">{label}</span>
          )}
          {!collapsed && ai && !isActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1] opacity-70" />
          )}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ collapsed, onToggle }) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-[#0a0f1e] flex flex-col transition-all duration-200 z-40 border-r border-[#1e293b]/80',
        collapsed ? 'w-[60px]' : 'w-[220px]'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-14 border-b border-[#1e293b]/80 px-4 shrink-0',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <div className="w-7 h-7 rounded-[7px] bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(99,102,241,0.4)]">
          <Zap size={13} className="text-white" fill="white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-white text-[13px] font-bold leading-none tracking-tight">WFX AI</div>
            <div className="text-[#475569] text-[10px] leading-none mt-0.5 font-medium">ERP Platform</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden space-y-4">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {!collapsed && (
              <div className="px-5 mb-1.5">
                <span className="text-[10px] font-semibold text-[#334155] uppercase tracking-widest">{group.label}</span>
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map(item => (
                <NavItem key={item.to} {...item} collapsed={collapsed} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* AI Model Status */}
      {!collapsed && (
        <div className="mx-3 mb-3 p-2.5 rounded-[8px] bg-[#0f172a] border border-[#1e293b]">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded flex items-center justify-center bg-[#4f46e5]/20">
              <Brain size={10} className="text-[#818cf8]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold text-[#e2e8f0] leading-none">WFX Model v2.1</div>
              <div className="text-[9px] text-[#475569] mt-0.5">Trained on your data</div>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] ai-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Settings + Collapse */}
      <div className="border-t border-[#1e293b]/80 py-2">
        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center h-8 mx-2 rounded-[6px] transition-colors duration-100',
              collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
              isActive ? 'bg-[#1e3a5f] text-white' : 'text-[#94a3b8] hover:bg-[#1e293b] hover:text-[#e2e8f0]'
            )
          }
        >
          <Settings size={14} className="shrink-0" />
          {!collapsed && <span className="text-[13px] font-medium">Settings</span>}
        </NavLink>
        <button
          onClick={onToggle}
          className={cn(
            'flex items-center h-8 mx-2 rounded-[6px] text-[#334155] hover:bg-[#1e293b] hover:text-[#94a3b8] transition-colors duration-100 w-[calc(100%-16px)]',
            collapsed ? 'justify-center' : 'gap-2.5 px-3'
          )}
        >
          {collapsed
            ? <ChevronRight size={14} />
            : <><ChevronLeft size={14} /><span className="text-[13px] font-medium">Collapse</span></>
          }
        </button>
      </div>
    </aside>
  )
}
